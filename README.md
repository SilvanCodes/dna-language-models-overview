# DNA language models: pretraining characteristics

A comparison table of DNA language models: GPN, PlantCAD1 (l20–l32), PlantCAD2 (S/M/L),
Botanic1 (S/M/L/XL) and NTv3 (`NTv3_pretrained`). It covers architecture, training objective,
parameters, embedding dimension, vocabulary, tokens seen, epochs, dataset size and corpus
composition. Each value is marked as stated in the paper, derived, read from the released
Hugging Face checkpoint or dataset, or confirmed in the model's code.

The content is in [`index.md`](index.md) and is published as a GitHub Pages site.

The page is laid out with [*Every Layout*](https://every-layout.dev) primitives from
[elc](https://github.com/SilvanCodes/elc): prose sits in a Stack inside a Center, capped at
the measure (60ch); the wide comparison table scrolls sideways in a Reel; spacing follows
elc's modular scale (`--s-5` … `--s5`, ratio *e*). In `index.md` the sections are wrapped in
`<div class="elc-…" markdown="1">` so kramdown still renders the Markdown inside them.

## Publishing

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, and select
   `main` and `/ (root)`.
3. The page builds with GitHub's Jekyll (kramdown with GitHub-flavoured Markdown, see
   `_config.yml`) and appears at `https://<user>.github.io/<repository>/`.

## Local preview

```sh
bundle install
bundle exec jekyll serve
```

Then open http://127.0.0.1:4000/.

## Layout

| Path | Purpose |
|---|---|
| `index.md` | The table and all notes (the page content) |
| `_config.yml` | Site title, description, Markdown settings |
| `_data/models.yml` | Data for the parameters-vs-tokens chart (parameters, tokens seen, epochs, notes) |
| `_includes/params_tokens_chart.html` | Chart markup and its data table |
| `assets/js/params_tokens_chart.js` | Draws the chart (plain SVG, no external libraries) |
| `_layouts/default.html` | Page template with the section navigation |
| `assets/css/elc.css` | Layout primitives (Stack, Center, Box, Cluster, Reel, …) after *Every Layout*, vendored unchanged from [SilvanCodes/elc](https://github.com/SilvanCodes/elc) |
| `assets/css/style.css` | Site styles on top of elc: text column at the measure, the comparison table as a Reel with a pinned model column, chart, light and dark mode |
| `Gemfile` | Local preview with the same plugin set as GitHub Pages |
