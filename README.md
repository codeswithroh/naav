# Naav

Type a Marathi family name and find the old Modi handwriting where it is written.

Work in progress. The search runs today on readings from a [public Modi model](https://github.com/lgtkgtv/ai4-transliteration-modi-to-marathi). Our own reader is not trained yet.

## Try it

```bash
npm install
npm run dev
```

## Measure it

`npm run evaluate` searches 106 personal names across 173 passages, using the public model's readings.

| Search | Right passage in the top 5 |
|---|---|
| Exact text | 35% |
| Fuzzy text | 71% |
| Naav | 76% |

Naav's lead over fuzzy search is 2 to 10 points (90% interval).

- These are short passages, not full pages.
- A larger archive is harder. Each doubling costs about 5 points.
- The public model was tested on 204 passages, but 31 of them have a near copy in its training data. They are left out here. Without them its character error is 34.3%, not 33.2%.

## Sources

Passages come from [MoDeTrans](https://huggingface.co/datasets/historyHulk/MoDeTrans) (MIT). The baseline readings were taken from the public model's repository (MIT).
