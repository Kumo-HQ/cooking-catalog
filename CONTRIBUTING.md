# Contributing

Use stable lowercase kebab-case ingredient IDs. Check existing entries before adding one. Add `ingredients/<id>/metadata.json` with id, name, category, aliases, optional emoji, images and metadataVersion. Keep recipe-specific labels separate. Do not add external nutrition or ontology datasets or credentials. Do not submit placeholder images. Put artwork at `ingredients/<id>/images/<style>.webp` and record its catalog-root-relative path in `images[style]`. For `cute-cel`, use a transparent 512 × 512 WebP with no labels or backing tile. Run `node scripts/build-index.mjs` after changing metadata.

## Translations

English `name` remains required. The optional `translations` object maps BCP 47 language tags to non-empty localized names (for example `zh-Hant` and `zh-Hans`). Missing translations fall back to English. Never change an ingredient ID to localize it. Keep `aliases` backward-compatible as an array. Regional names should preserve ingredient identity; do not merge distinct noodle types. New ingredients need not supply translations.
