# Agent instructions

Read CONTRIBUTING.md. Preserve existing IDs. Add factual basic ingredient metadata only; never invent nutrition, allergen or ontology data. Do not generate images until requested. Add nutrition in `ingredients/<id>/nutrition.json`. Run `node --test scripts/build-index.test.mjs` and `node scripts/build-index.mjs` to verify a local preview; never commit generated `index.json` or root `nutrition.json` in a contribution PR. Restore only those generated files to their branch base before committing; CI publishes them from main.
