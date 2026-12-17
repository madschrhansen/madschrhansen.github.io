# Personal website

A [Quarto](https://quarto.org) website: home, about, publications and a blog of Bayesian data analysis examples.

## Edit
- `index.qmd`, `about.qmd`: home and about pages (fill in the [bracketed] placeholders).
- `publications.yml`: one entry per paper; the Publications page is generated from it.
- `blog/posts/<slug>/index.qmd` (or `.ipynb`): one folder per post.
- `theme.scss`, `theme-dark.scss`, `styles.css`: light and dark colours and fonts (prior sky #0284C7, posterior navy #1E3A8A).
- Edit the CV in `cv/cv.typ` and rebuild it with `quarto typst compile --root . --font-path cv/fonts cv/cv.typ assets/cv.pdf`. Put your portrait at `assets/portrait.jpg` (update `about.qmd`).

## Preview and publish
```bash
pip install -r requirements.txt
quarto preview          # live preview
quarto render           # runs notebooks; results are cached in _freeze/
git add . && git commit -m "New post" && git push
```
Commit the `_freeze/` folder: GitHub Actions reuses those results instead of rerunning the models, then publishes to the `gh-pages` branch.
In the repo's Settings → Pages, set the source to the `gh-pages` branch.

## Post thumbnails
`assets/thumbs/` has a thumbnail for each topic (beta-binomial, hierarchical, posterior-predictive, loo-comparison, prior-predictive, gaussian-process). Pick one in a post's front matter, e.g. `image: /assets/thumbs/loo-comparison.svg`.

## Organisation badges (About page)
Each experience/education row shows the organisation's logo from `assets/logos/` (Maersk star public domain; Nordea symbol from companieslogo.com; University of Oxford logo from ox.ac.uk; MIT 2023 logo public domain; UC Davis seal from Wikimedia Commons; University of Copenhagen seal CC BY-SA 4.0, all via Wikimedia Commons). Use `![Name](assets/logos/x.png){.org-badge}`; a text monogram like `[KU]{.org-badge}` also works.

## Toolbox logos (About page)
Icons in `assets/tools/` come from each project's own GitHub repository (NumPyro docs, JAX, Optax, Flax, ArviZ, plotly.py docs, Quarto VS Code extension, polars-static). Chips link to each project's homepage. Edit the `::: {.toolbox}` block in about.qmd to add or remove chips.

## English / Danish
Danish versions of Home, About, Publications and the blog index live in `da/`. Blog posts stay in English (the Danish blog index says so). The navbar "DA"/"EN" link and the Danish navbar labels are handled by `lang-switch.html`, which maps each page to its counterpart. When you edit an English page, update its `da/` twin too.

## References in blog posts

All posts under `blog/posts/` share `blog/references.bib` (set in `blog/posts/_metadata.yml`).
Add a BibTeX entry there, then cite it in a post with `[@key]` (in parentheses), `@key` (in the text)
or `[@key, ch. 2]` (with a locator). A "References" section is added to the end of the post automatically.

## Notebooks

Each post has a runnable notebook in `assets/notebooks/` (linked from the post's Notebook menu and opened in Colab from the `main` branch). After editing a post, rebuild them with `python tools/make_notebooks.py` and commit the result.
