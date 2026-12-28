import argparse
import json
from pathlib import Path

import torch

from naav_reader.data import split
from naav_reader.model import BASE, load_model, load_processor
from naav_reader.prompt import ask
from naav_reader.readings import merge_readings


def generate(model, processor, image, **options) -> list[str]:
    inputs = processor.apply_chat_template(
        ask(image), add_generation_prompt=True, enable_thinking=False, tokenize=True, return_dict=True, return_tensors="pt"
    ).to(model.device)
    with torch.inference_mode():
        output = model.generate(**inputs, max_new_tokens=400, **options)
    return processor.batch_decode(output[:, inputs["input_ids"].shape[1] :], skip_special_tokens=True)


def parse() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--folds", type=Path, required=True)
    parser.add_argument("--fold", type=int, required=True)
    parser.add_argument("--adapter")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--base", default=BASE)
    parser.add_argument("--samples", type=int, default=15)
    parser.add_argument("--temperature", type=float, default=0.7)
    return parser.parse_args()


def main() -> None:
    args = parse()
    _, rows = split(json.loads(args.folds.read_text()), args.fold)
    processor = load_processor(args.base)
    model = load_model(args.base, args.adapter)
    examples = []
    for row in rows:
        greedy = generate(model, processor, row["image"], do_sample=False)[0]
        samples = generate(
            model, processor, row["image"], do_sample=True, temperature=args.temperature, num_return_sequences=args.samples
        )
        examples.append(
            {
                "filename": row["filename"],
                "ground_truth": row["text"],
                "predicted": " ".join(greedy.split()),
                "readings": merge_readings(greedy, samples),
            }
        )
        if len(examples) % 20 == 0:
            print(f"{len(examples)} of {len(rows)}", flush=True)
    args.out.write_text(json.dumps({"base": args.base, "fold": args.fold, "examples": examples}, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    main()
