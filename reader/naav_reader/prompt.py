from PIL import Image

INSTRUCTION = "Read this handwritten Marathi passage in Modi script. Write it in Devanagari, exactly as spelled, and nothing else."


def ask(image: Image.Image) -> list[dict]:
    return [{"role": "user", "content": [{"type": "image", "image": image}, {"type": "text", "text": INSTRUCTION}]}]


def answered(image: Image.Image, text: str) -> list[dict]:
    return [*ask(image), {"role": "assistant", "content": [{"type": "text", "text": text}]}]
