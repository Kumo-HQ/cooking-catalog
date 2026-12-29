# Ingredient Catalog

Community-maintained ingredient and cooking-technique artwork, reproducible generation prompts, and tutorial links. Stable IDs are independent of recipe labels.

Each ingredient has `ingredients/<id>/metadata.json`; artwork lives at `ingredients/<id>/images/<style>.webp`. Style definitions live in `styles/`, generation templates in `prompts/<style>/`.

Starter entries cover Recipe Visualizer examples. The first artwork pack adds 512 × 512 transparent Cute Cel-Shaded WebP icons. The [two source sheets](prompts/cute-cel/references/) are retained as style references; render the individual icons, not the sheets. Image paths in metadata and `index.json` are relative to this catalog’s root.

Technique metadata can include links to original tutorial uploads. [`nutrition.json`](nutrition.json) is the generated public aggregate of optional per-ingredient nutrition records in `ingredients/<id>/nutrition.json`, separate from the artwork index. Each entry states its mass or volume basis and source. Check the preparation state and any product or proxy notes before using a value. These are ingredient references, not measured finished-dish totals. Unknown values are not zero. The catalog does not mirror external nutrition or ontology databases.

Both `index.json` and root `nutrition.json` are generated on main. Contributors edit individual source files; see [CONTRIBUTING.md](CONTRIBUTING.md) for validation and PR preview instructions.
