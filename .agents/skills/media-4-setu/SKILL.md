---
name: media-4-setu
description: Manage and validate devotional feed images, story covers, and deity portraits in media-4-setu for JapSetu.
---

# media-4-setu Workflow

Daily feed artwork and posts are limited to Krishna, Ram, Shiv and Hanuman. Set the category field in feed/posts.json to krishna, ram, shiv or hanuman. Group Bal Krishna and Radha Krishna under Krishna, Sita Ram under Ram, and Shiv Parvati under Shiv. Only generate other deity artwork for a specific story, Chalisa, Aarti or other library entry. Keep those assets outside the Daily feed.

Use this skill when adding, updating, or validating images and manifests in `media-4-setu`.

## Image Standards

- **Format:** All published images must be valid `.webp` files (never `.png`/`.jpg` renamed to `.webp`).
- **Feed (`feed/`):** Modern devotional status art in `4:5` (`1080x1350`) or `1:1` (`1080x1080`), with optional `_t.webp` thumbnails (`400px` wide). No watermarks, no embedded text borders.
- **Stories (`stories/`):** Landscape `16:9` (`1280x720`) illustrations with the main subject near the center. Keep filenames matching story IDs (`hill.webp`, `shabari.webp`, `shiva.webp`, `prahlad.webp`, `hanuman.webp`, `sudama.webp`).
- **Deities (`deities/`):** Square `768x768` portraits with faces inside the central 75% safe zone.

## Manifest Schema

### `feed/posts.json`
Each item in `items` requires:
- `id`: unique slug (e.g. `"krishna-flute-glow"`)
- `god`: `{ "en": "Shri Krishna", "hi": "श्री कृष्ण" }`
- `title`: `{ "en": "...", "hi": "..." }`
- `desc`: `{ "en": "...", "hi": "..." }`
- `file`: relative path (e.g. `"feed/01.webp"`)
- `thumb`: relative thumbnail path (e.g. `"feed/01_t.webp"`)
- `aspectRatio`: number (`0.8` for 4:5, `1` for 1:1)
- `tags`: string array

### `stories/stories.json`
Each item in `items` requires:
- `id`: story ID matching JapSetu's `src/stories.js`
- `god`: `{ "en": "...", "hi": "..." }`
- `title`: `{ "en": "...", "hi": "..." }`
- `source`: `{ "en": "...", "hi": "..." }`
- `desc`: `{ "en": "...", "hi": "..." }`
- `file`: relative path (e.g. `"stories/hill.webp"`)
- `thumb`: relative thumbnail path
- `aspectRatio`: `1.78`

## Validation

Always run after editing manifests or adding images:
```sh
npm run validate
```
