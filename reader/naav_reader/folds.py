import re
from collections import Counter, defaultdict
from collections.abc import Iterable, Mapping

NOT_DEVANAGARI = re.compile(r"[^\u0900-\u097F]")


def shingles(text: str, size: int = 5) -> set[str]:
    clean = NOT_DEVANAGARI.sub("", text)
    return {clean[i : i + size] for i in range(max(1, len(clean) - size + 1))}


def related_groups(texts: Mapping[str, str], overlap: float = 0.4, common: int = 8, least: int = 6) -> list[list[str]]:
    parent = {key: key for key in texts}

    def root(key: str) -> str:
        while parent[key] != key:
            parent[key] = parent[parent[key]]
            key = parent[key]
        return key

    raw = {key: shingles(text) for key, text in texts.items()}
    spread = Counter(part for parts in raw.values() for part in parts)
    pieces = {key: {part for part in parts if spread[part] <= common} for key, parts in raw.items()}
    holders: dict[str, list[str]] = defaultdict(list)
    for key, parts in pieces.items():
        shared: dict[str, int] = defaultdict(int)
        for part in parts:
            for other in holders[part]:
                shared[other] += 1
            holders[part].append(key)
        for other, count in shared.items():
            if count >= least and count / min(len(parts), len(pieces[other])) >= overlap:
                parent[root(key)] = root(other)
    groups: dict[str, list[str]] = defaultdict(list)
    for key in texts:
        groups[root(key)].append(key)
    return [sorted(group) for group in groups.values()]


def assign_folds(texts: Mapping[str, str], count: int, first: Iterable[str] = ()) -> dict[str, int]:
    pinned = set(first)
    groups = sorted(related_groups(texts), key=lambda group: (-len(group), group[0]))
    sizes = [0] * count
    folds: dict[str, int] = {}
    waiting = []
    for group in groups:
        if pinned.intersection(group):
            folds.update(dict.fromkeys(group, 0))
            sizes[0] += len(group)
        else:
            waiting.append(group)
    for group in waiting:
        target = sizes.index(min(sizes))
        folds.update(dict.fromkeys(group, target))
        sizes[target] += len(group)
    return folds
