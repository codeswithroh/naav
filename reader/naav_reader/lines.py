import numpy as np
from PIL import Image

Box = tuple[float, float, float, float]


def smooth(values: np.ndarray, size: int) -> np.ndarray:
    kernel = np.hanning(size + 2)[1:-1]
    return np.convolve(values, kernel / kernel.sum(), mode="same")


def ink_of(image: Image.Image) -> np.ndarray:
    gray = np.asarray(image.convert("L"))
    return gray < min(150, gray.mean() * 0.8)


def longest_runs(ink: np.ndarray, reach: int = 24) -> np.ndarray:
    total = np.cumsum(np.pad(ink.astype(np.int32), ((0, 0), (1, 0))), axis=1)
    return ((total[:, reach:] - total[:, :-reach]) >= reach * 0.9).sum(axis=1).astype(float)


def find_lines(image: Image.Image) -> list[Box]:
    ink = ink_of(image)
    height, width = ink.shape
    profile = smooth(longest_runs(ink), max(5, height // 40)) + 0.15 * smooth(ink.sum(axis=1).astype(float), max(5, height // 25))
    gap = height / 6.4
    floor = profile.max() * 0.26
    peaks: list[int] = []
    for row in np.argsort(profile)[::-1]:
        if profile[row] < floor:
            break
        if all(abs(row - peak) >= gap for peak in peaks):
            peaks.append(int(row))
    peaks.sort()
    pitch = int(np.median(np.diff(peaks))) if len(peaks) > 1 else height // 2
    boxes = []
    for peak in peaks:
        top, bottom = max(0, peak - int(pitch * 0.3)), min(height, peak + int(pitch * 0.68))
        hanging = ink[min(bottom - 1, peak + max(4, int(pitch * 0.12))) : bottom]
        columns = np.flatnonzero(hanging.sum(axis=0) >= max(3, pitch // 25))
        if columns.size > width * 0.08:
            left, right = np.percentile(columns, [0.3, 99.7])
            boxes.append((left / width, top / height, (right - left) / width, (bottom - top) / height))
    return [tuple(round(float(value), 4) for value in box) for box in boxes]
