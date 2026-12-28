import random

from PIL import Image, ImageFilter


def vary(image: Image.Image, rng: random.Random) -> Image.Image:
    page = image.convert("L")
    if rng.random() < 0.7:
        page = page.rotate(rng.uniform(-2.5, 2.5), Image.Resampling.BICUBIC, expand=True, fillcolor=255)
    if rng.random() < 0.5:
        shear = rng.uniform(-0.12, 0.12)
        shift = -shear * page.height / 2
        page = page.transform(page.size, Image.Transform.AFFINE, (1, shear, shift, 0, 1, 0), Image.Resampling.BICUBIC, fillcolor=255)
    if rng.random() < 0.4:
        page = page.filter(rng.choice([ImageFilter.MinFilter(3), ImageFilter.MaxFilter(3)]))
    if rng.random() < 0.5:
        scale = rng.uniform(0.7, 1.15)
        page = page.resize((round(page.width * scale), round(page.height * scale)), Image.Resampling.BICUBIC)
    if rng.random() < 0.3:
        page = page.filter(ImageFilter.GaussianBlur(rng.uniform(0.3, 1.0)))
    return page.convert("RGB")
