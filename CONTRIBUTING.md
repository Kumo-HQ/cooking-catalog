# Contributing

Use stable lowercase kebab-case ingredient IDs. Check existing entries before adding one. Add `ingredients/<id>/metadata.json` with id, name, category, aliases, optional emoji, images and metadataVersion. Keep recipe-specific labels separate. Do not add external nutrition or ontology datasets or credentials. Do not submit placeholder images. Put artwork at `ingredients/<id>/images/<style>.webp` and record its catalog-root-relative path in `images[style]`. For `cute-cel`, use a transparent 512 × 512 WebP with no labels or backing tile. Run `node --test scripts/build-index.test.mjs` and `node scripts/build-index.mjs` after changing metadata.

## Translations

English `name` remains required. The optional `translations` object maps BCP 47 language tags to non-empty localized names (for example `zh-Hant` and `zh-Hans`). Missing translations fall back to English. Never change an ingredient ID to localize it. Keep `aliases` backward-compatible as an array. Regional names should preserve ingredient identity; do not merge distinct noodle types. New ingredients need not supply translations.

## Nutrition and tutorials

Add directly sourced nutrition references in an optional `ingredients/<id>/nutrition.json` file, containing the single record (no enclosing ingredient ID), not to artwork metadata or the generated root nutrition.json. Use the source’s stated `basis` (`amount` and `unit`: `g` or `ml`), with optional `energyKcal`, `proteinG`, `fatG`, and `carbohydrateG`. Include a `source` string identifying the exact data record or product label, its preparation and edible portion where relevant, and a direct link. Mark brand examples and proxies as such. Do not turn a trace, unknown, or ambiguous ingredient identity into a zero or a generic value. Ingredient values are not values for strained broth or cooked dishes.

Store technique tutorial links in `techniques/<id>/metadata.json` under `media` and regenerate a local preview. Use the original upload’s direct URL, title, and creator, with its language when verified.

## Generated distribution files and concurrent contribution PRs

`index.json` and the root `nutrition.json` are generated public compatibility files, not authoring sources. Both retain their existing JSON shapes and URLs. Contributors edit only individual metadata, nutrition, artwork and prompt files. Two contributions to different ingredients no longer edit the same files; edits to the same ingredient still require normal review.

1. Start your branch from current main. Add or edit the individual source files, including `ingredients/<id>/nutrition.json` when needed.
2. Run the builder and tests; inspect both generated files locally. Before committing, restore **only** the generated aggregate files to the branch's committed version (e.g., `git restore -- index.json nutrition.json`) and stage the source files. Do not discard source changes. The PR's catalog-preview CI artifact contains the regenerated aggregates; use those for pre-merge preview with that branch's artwork, not stale root files from the source branch.
3. CI checks source records and rejects authored aggregate edits on PRs. After merge, the serialized main publisher regenerates both files together. It refreshes main and retries if another merge wins the push race, without a force-push.
4. Allow the main Catalog index workflow to complete before relying on the updated raw/CDN aggregates. A failed publication is visible in CI; retry its workflow rather than manually editing the generated files.

Keep public PR titles, summaries, filenames and prompts generic (reusable constituent assets only), never disclose private recipes, review decisions or cooking plans.
