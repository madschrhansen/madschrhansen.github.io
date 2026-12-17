"""Build a runnable Jupyter notebook for every blog post.

Each blog/posts/<slug>/index.qmd becomes assets/notebooks/<slug>.ipynb: the post's
prose and code, without outputs, with an install cell first so it runs on Colab.
Run from the repository root after editing a post:

    python tools/make_notebooks.py

Needs the quarto CLI on PATH (it does the .qmd -> .ipynb conversion).
"""
import json, pathlib, re, subprocess, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "notebooks"
SITE = "https://madschrhansen.github.io"
INSTALL = "%pip install -q numpyro arviz polars plotly"


def md_cell(text):
    return {"cell_type": "markdown", "metadata": {}, "source": text.strip("\n").splitlines(True)}


def code_cell(text):
    return {"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
            "source": text.strip("\n").splitlines(True)}


def tidy_markdown(text):
    # Observable widgets only run on the site: the first one becomes a pointer to the post, the rest go
    note = "*The interactive widget runs in your browser and is only in the blog post.*\n\n"
    text = re.sub(r"```\{ojs\}.*?```\n?", "\x00", text, flags=re.S)
    text = re.sub(r"(\x00\s*)+", note, text, count=1).replace("\x00", "")
    text = re.sub(r"```\{=html\}.*?```\n?", "", text, flags=re.S)         # raw HTML (series navigator)
    text = re.sub(r"^:::.*\n?", "", text, flags=re.M)                     # Quarto fenced divs
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def build(qmd):
    slug = qmd.parent.name
    url = f"{SITE}/blog/posts/{slug}/"
    with tempfile.TemporaryDirectory() as tmp:
        tmp_nb = pathlib.Path(tmp) / f"{slug}.ipynb"
        subprocess.run(["quarto", "convert", str(qmd), "-o", str(tmp_nb)], check=True, capture_output=True)
        nb = json.loads(tmp_nb.read_text())
    cells, meta = [], {}
    for c in nb["cells"]:
        src = "".join(c["source"])
        if c["cell_type"] == "markdown" and src.startswith("---") and not meta:
            fm, _, rest = src[3:].partition("\n---")
            for line in fm.splitlines():
                k, _, v = line.partition(":")
                meta[k.strip()] = v.strip().strip('"')
            src = rest
        if c["cell_type"] == "markdown":
            src = tidy_markdown(src)
            if src:
                cells.append(md_cell(src))
        else:
            cells.append(code_cell(src))
    intro = (f"# {meta.get('title', slug)}\n\n{meta.get('description', '')}\n\n"
             f"This notebook accompanies the blog post at [{url}]({url}), where you'll also find the plots, "
             "the interactive parts and the references. Run the cell below first to install the packages.")
    nb["cells"] = [md_cell(intro), code_cell(INSTALL)] + cells
    nb["metadata"] = {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
                      "language_info": {"name": "python"}}
    nb["nbformat"], nb["nbformat_minor"] = 4, 5
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{slug}.ipynb").write_text(json.dumps(nb, indent=1, ensure_ascii=False) + "\n")
    return slug


if __name__ == "__main__":
    for qmd in sorted((ROOT / "blog" / "posts").glob("*/index.qmd")):
        print("notebook:", build(qmd))
