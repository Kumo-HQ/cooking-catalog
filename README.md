# Ingredient Catalog

Community-maintained ingredient artwork and reproducible generation prompts. Stable ingredient IDs are independent of recipe labels. External nutrition and ontology data are not hosted here.

Each ingredient has `ingredients/<id>/metadata.json`; artwork lives at `ingredients/<id>/images/<style>.webp`. Style definitions live in `styles/`, generation templates in `prompts/<style>/`.

Starter entries cover Recipe Visualizer examples. The first artwork pack adds 512 × 512 transparent Cute Cel-Shaded WebP icons. The [two source sheets](prompts/cute-cel/references/) are retained as style references; render the individual icons, not the sheets. Image paths in metadata and `index.json` are relative to this catalog’s root.
