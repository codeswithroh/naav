import argparse
import json
import random
import time
from pathlib import Path

from peft import LoraConfig, get_peft_model
from torch.utils.data import Dataset
from transformers import Trainer, TrainingArguments

from naav_reader.augment import vary
from naav_reader.data import split
from naav_reader.model import BASE, load_model, load_processor
from naav_reader.prompt import answered, ask

IGNORED = -100


class Passages(Dataset):
    def __init__(self, rows, seed: int):
        self.rows = rows
        self.rng = random.Random(seed)

    def __len__(self) -> int:
        return len(self.rows)

    def __getitem__(self, index: int) -> dict:
        row = self.rows[index]
        return {"image": vary(row["image"], self.rng), "text": " ".join(row["text"].split())}


class Collate:
    def __init__(self, processor):
        self.processor = processor
        self.processor.tokenizer.padding_side = "right"

    def encode(self, chats: list, images: list, **options):
        texts = [self.processor.apply_chat_template(chat, tokenize=False, enable_thinking=False, **options) for chat in chats]
        return self.processor(text=texts, images=images, padding=True, return_tensors="pt")

    def __call__(self, rows: list[dict]) -> dict:
        images = [row["image"] for row in rows]
        batch = self.encode([answered(row["image"], row["text"]) for row in rows], images)
        questions = self.encode([ask(image) for image in images], images, add_generation_prompt=True)
        labels = batch["input_ids"].clone()
        labels[batch["attention_mask"] == 0] = IGNORED
        for label, length in zip(labels, questions["attention_mask"].sum(1).tolist()):
            label[:length] = IGNORED
        return {**batch, "labels": labels}


def parse() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--folds", type=Path, required=True)
    parser.add_argument("--fold", type=int, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--base", default=BASE)
    parser.add_argument("--epochs", type=float, default=6)
    parser.add_argument("--batch", type=int, default=4)
    parser.add_argument("--rate", type=float, default=1e-4)
    parser.add_argument("--rank", type=int, default=32)
    parser.add_argument("--max-steps", type=int, default=-1)
    return parser.parse_args()


def main() -> None:
    args = parse()
    rows, _ = split(json.loads(args.folds.read_text()), args.fold)
    processor = load_processor(args.base)
    model = load_model(args.base)
    model.config.use_cache = False
    model.enable_input_require_grads()
    lora = LoraConfig(r=args.rank, lora_alpha=args.rank * 2, lora_dropout=0.05, target_modules="all-linear", task_type="CAUSAL_LM")
    model = get_peft_model(model, lora)
    model.print_trainable_parameters()
    started = time.time()
    trainer = Trainer(
        model=model,
        train_dataset=Passages(rows, seed=args.fold),
        data_collator=Collate(processor),
        args=TrainingArguments(
            output_dir=str(args.out / "checkpoints"),
            num_train_epochs=args.epochs,
            max_steps=args.max_steps,
            per_device_train_batch_size=args.batch,
            gradient_accumulation_steps=2,
            learning_rate=args.rate,
            warmup_steps=40,
            lr_scheduler_type="cosine",
            bf16=True,
            gradient_checkpointing=True,
            logging_steps=10,
            save_strategy="epoch",
            save_total_limit=1,
            dataloader_num_workers=4,
            remove_unused_columns=False,
            report_to="none",
            seed=args.fold,
        ),
    )
    result = trainer.train()
    model.save_pretrained(args.out / "adapter")
    summary = {
        "base": args.base,
        "fold": args.fold,
        "passages": len(rows),
        "epochs": args.epochs,
        "loss": result.training_loss,
        "minutes": round((time.time() - started) / 60, 1),
    }
    (args.out / "training.json").write_text(json.dumps(summary, indent=2) + "\n")


if __name__ == "__main__":
    main()
