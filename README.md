# Naav

Type a Marathi family name and find the old Modi handwriting where it is written.

Work in progress. The search runs today on readings from a [public Modi model](https://github.com/lgtkgtv/ai4-transliteration-modi-to-marathi). Our own reader is not trained yet.

## Try it

```bash
npm install
npm run dev
```

## Measure it

`npm run evaluate` searches 122 personal names across 204 held-out passages, using the public model's readings.

| Search | Right passage in the top 5 |
|---|---|
| Exact text | 36% |
| Fuzzy text | 68% |
| Naav | 72% |

Naav's lead over fuzzy search is 1 to 7 points (90% interval). These are short passages, not full pages, and a larger archive is harder: the same test on 102 passages gives 79%.

## Sources

Passages come from [MoDeTrans](https://huggingface.co/datasets/historyHulk/MoDeTrans) (MIT). The 30 shown here and the baseline readings were taken from the public model's repository (MIT).
