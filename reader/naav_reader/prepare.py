import argparse
import json
import re
from pathlib import Path

from naav_reader.data import load_passages, write_folds

NAME_ENDINGS = re.compile(r"(जी|राव|राऊ|राउ|पंत|भट|कर|बाई|शास्त्री|सिंग|खान|नाथ|राम|दास)$")
WORD = re.compile(r"[\u0900-\u097F]+")


def likely_names(texts: list[str], ordinary: set[str]) -> list[str]:
    words = {word for text in texts for word in WORD.findall(text)}
    return sorted(word for word in words if len(word) >= 5 and NAME_ENDINGS.search(word) and word not in ordinary)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("data", type=Path)
    data = parser.parse_args().data
    write_folds(data / "folds.json", data / "baseline" / "public-model-readings.json")
    ordinary = set(json.loads((data / "not-names.json").read_text()))
    names = likely_names(load_passages()["text"], ordinary)
    (data / "names-all.json").write_text(json.dumps({"people": names}, ensure_ascii=False, indent=1) + "\n")
    print(len(names), "names")


if __name__ == "__main__":
    main()
