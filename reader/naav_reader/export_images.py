import argparse
import json
from pathlib import Path

from naav_reader.data import load_passages
from naav_reader.lines import find_lines


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("readings", type=Path)
    parser.add_argument("images", type=Path)
    parser.add_argument("lines", type=Path)
    parser.add_argument("--width", type=int, default=880)
    args = parser.parse_args()
    wanted = {example["filename"] for example in json.loads(args.readings.read_text())["examples"]}
    args.images.mkdir(parents=True, exist_ok=True)
    lines = {}
    for row in load_passages():
        if row["filename"] not in wanted:
            continue
        image = row["image"].convert("L")
        lines[row["filename"]] = find_lines(image)
        small = image.resize((args.width, round(args.width * image.height / image.width)))
        small.save(args.images / f"{Path(row['filename']).stem}.webp", quality=52, method=6)
    args.lines.write_text(json.dumps(lines) + "\n")
    print(len(lines), "passages")


if __name__ == "__main__":
    main()
