from collections import Counter


def merge_readings(greedy: str, samples: list[str]) -> list[dict]:
    counts = Counter(" ".join(text.split()) for text in [greedy, *samples])
    total = sum(counts.values())
    return [{"text": text, "weight": round(count / total, 4)} for text, count in counts.most_common() if text]
