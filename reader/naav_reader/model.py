import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

BASE = "Qwen/Qwen3.5-4B"
MIN_PIXELS = 256 * 32 * 32
MAX_PIXELS = 768 * 32 * 32


def load_processor(name: str = BASE):
    processor = AutoProcessor.from_pretrained(name)
    processor.image_processor.size = {"shortest_edge": MIN_PIXELS, "longest_edge": MAX_PIXELS}
    return processor


def load_model(name: str = BASE, adapter: str | None = None):
    model = AutoModelForImageTextToText.from_pretrained(name, dtype=torch.bfloat16, device_map="auto")
    if adapter is None:
        return model
    from peft import PeftModel

    return PeftModel.from_pretrained(model, adapter).merge_and_unload().eval()
