# Contributing

Use stable lowercase kebab-case ingredient IDs. Check existing entries before adding one. Add `ingredients/<id>/metadata.json` with id, name, category, aliases, optional emoji, images and metadataVersion. Keep recipe-specific labels separate. Do not add external nutrition or ontology datasets or credentials. Do not submit placeholder images. Put artwork at `ingredients/<id>/images/<style>.webp` and record its catalog-root-relative path in `images[style]`. For `cute-cel`, use a transparent 512 × 512 WebP with no labels or backing tile. Run `node scripts/build-index.mjs` after changing metadata.

## Translations

English `name` remains required. The optional `translations` object maps BCP 47 language tags to non-empty localized names (for example `zh-Hant` and `zh-Hans`). Missing translations fall back to English. Never change an ingredient ID to localize it. Keep `aliases` backward-compatible as an array. Regional names should preserve ingredient identity; do not merge distinct noodle types. New ingredients need not supply translations.

## Nutrition and tutorials

Add directly sourced nutrition references to `nutrition.json` under the stable ingredient ID, not to artwork metadata. Use the source’s stated `basis` (`amount` and `unit`: `g` or `ml`), with optional `energyKcal`, `proteinG`, `fatG`, and `carbohydrateG`. Include a `source` string identifying the exact data record or product label, its preparation and edible portion where relevant, and a direct link. Mark brand examples and proxies as such. Do not turn a trace, unknown, or ambiguous ingredient identity into a zero or a generic value. Ingredient values are not values for strained broth or cooked dishes.

Store technique tutorial links in `techniques/<id>/metadata.json` under `media` and regenerate the index. Use the original upload’s direct URL, title, and creator, with its language when verified.
