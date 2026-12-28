import json
from pathlib import Path

from naav_reader.folds import assign_folds

DATASET = "historyHulk/MoDeTrans"


def load_passages():
    from datasets import load_dataset

    return load_dataset(DATASET, split="train")


def write_folds(target: Path, public_readings: Path, count: int = 5) -> dict[str, int]:
    passages = load_passages().select_columns(["filename", "text"])
    pinned = [example["filename"] for example in json.loads(public_readings.read_text())["examples"]]
    folds = assign_folds(dict(zip(passages["filename"], passages["text"])), count, pinned)
    target.write_text(json.dumps(folds, indent=1, sort_keys=True) + "\n")
    return folds


def split(folds: dict[str, int], held_out: int):
    passages = load_passages()
    names = passages["filename"]
    keep = [i for i, name in enumerate(names) if folds[name] != held_out]
    test = [i for i, name in enumerate(names) if folds[name] == held_out]
    return passages.select(keep), passages.select(test)
