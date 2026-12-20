# media-4-setu

Daily feed artwork and posts are limited to Krishna, Ram, Shiv and Hanuman. Set the category field in feed/posts.json to krishna, ram, shiv or hanuman. Group Bal Krishna and Radha Krishna under Krishna, Sita Ram under Ram, and Shiv Parvati under Shiv. Only generate other deity artwork for a specific story, Chalisa, Aarti or other library entry. Keep those assets outside the Daily feed.

Static devotional media repository for **JapSetu**.

## Structure

```text
media-4-setu/
├── feed/
│   ├── posts.json        # Daily feed manifest (god name, title, desc, file, thumb)
│   ├── 01.webp           # 1080x1350 (4:5) or 1080x1080 (1:1) WebP
│   └── 01_t.webp         # Optional 400px thumbnail WebP
├── stories/
│   ├── stories.json      # Story covers & metadata
│   ├── hill.webp         # 1280x720 (16:9) WebP
│   └── hill_t.webp       # Optional thumbnail WebP
├── deities/              # 768x768 WebP picker portraits (radha.webp, ram.webp, ...)
├── scripts/
│   └── validate.cjs      # Validates JSON manifests and WebP files
└── .agents/skills/
    └── media-4-setu/SKILL.md
```

## CDN Usage (GitHub + jsDelivr)

Once pushed to GitHub (`<owner>/media-4-setu` on `main`):

- Feed manifest: `https://cdn.jsdelivr.net/gh/<owner>/media-4-setu@main/feed/posts.json`
- Stories manifest: `https://cdn.jsdelivr.net/gh/<owner>/media-4-setu@main/stories/stories.json`
- Image URL: `https://cdn.jsdelivr.net/gh/<owner>/media-4-setu@main/<item.file>`

## Validation

```sh
npm run validate
```
