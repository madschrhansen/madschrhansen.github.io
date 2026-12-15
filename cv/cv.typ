// Example CV. Edit, then build with:  quarto typst compile --font-path cv/fonts cv/cv.typ assets/cv.pdf
#let ink = rgb("#14171F")
#let muted = rgb("#4A5160")
#let post = rgb("#1E3A8A")
#let prior = rgb("#0284C7")
#let rule = rgb("#E2E5EB")
#set page(paper: "a4", margin: (x: 2cm, y: 1.8cm),
  footer: context [#set text(8pt, fill: muted); Mads Christian Hansen · CV #h(1fr) #counter(page).display() / #counter(page).final().first()])
// Two typefaces, as on the website: Newsreader for the name and section headings, Inter for everything else.
#set text(font: "Inter", size: 10pt, fill: ink, fallback: false)
#set strong(delta: 200)
#set par(leading: 0.62em)
#let serif = "Newsreader 16pt"
#let date(it) = text(size: 9pt, fill: muted, number-type: "lining", number-width: "tabular", it)

#let section(title) = {
  v(14pt)
  text(font: serif, size: 15pt, weight: "medium", title)
  v(-6pt)
  line(length: 100%, stroke: 0.6pt + rule)
  v(2pt)
}
#let entry(when, what, where, note: none) = grid(
  columns: (2.8cm, 1fr), column-gutter: 10pt, row-gutter: 4pt,
  date(when),
  [*#what* \ #text(fill: muted, where) #if note != none [ \ #text(size: 9.5pt, note)]],
)
#let pub(year, kind, title, authors, venue, doi: none) = grid(
  columns: (2.8cm, 1fr), column-gutter: 10pt,
  date(year),
  [#text(size: 7.5pt, weight: "semibold", tracking: 0.06em, fill: prior, upper(kind)) \ #text(weight: "semibold", title) \ #text(size: 9.5pt, fill: muted)[#authors · _#venue _#if doi != none [ · #link("https://doi.org/" + doi)[doi:#doi]]]],
)

// Header
#grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
  [
    #text(font: serif, size: 28pt, weight: "medium")[Mads Christian Hansen] \
    #v(-2pt)
    #text(size: 11pt, fill: muted)[Senior AI/ML Scientist at A.P. Moller – Maersk · PhD in Statistics]
  ],
  // posterior mark
  box(width: 2.6cm, height: 1.1cm, {
    place(curve(stroke: (paint: prior, thickness: 1pt, dash: "dashed"),
      curve.move((0cm, 1.05cm)), curve.cubic((0.9cm, 1.0cm), (0.9cm, 0.55cm), (1.3cm, 0.55cm)),
      curve.cubic((1.7cm, 0.55cm), (1.7cm, 1.0cm), (2.6cm, 1.05cm))))
    place(curve(stroke: 1.4pt + post, fill: post.transparentize(84%),
      curve.move((0.6cm, 1.1cm)), curve.cubic((1.3cm, 1.1cm), (1.3cm, 0.05cm), (1.6cm, 0.05cm)),
      curve.cubic((1.9cm, 0.05cm), (1.9cm, 1.1cm), (2.5cm, 1.1cm)), curve.close()))
  }),
)
#v(4pt)
#text(size: 9pt, fill: muted)[Copenhagen, Denmark · madschrhansen\@proton.me · linkedin.com/in/madschansen · github.com/madschrhansen · scholar.google.com/citations?user=tW1IiNUAAAAJ]

#section[Profile]
Senior AI/ML Scientist at Maersk working on forecasting and applied machine learning, with a background in mathematical statistics and stochastic processes. Previously quantitative analyst and data scientist at Nordea, and PhD and postdoc at the University of Copenhagen. I write about Bayesian data analysis with NumPyro, ArviZ and Quarto.

#section[Experience]
#entry("2025–now", "Senior AI/ML Scientist", "A.P. Moller – Maersk, Copenhagen · Data & Analytics")
#v(6pt)
#entry("2022–2025", "Data Scientist", "A.P. Moller – Maersk, Copenhagen · Forecasting")
#v(6pt)
#entry("2022", "Data Scientist / Senior Analyst", "Nordea · e-Trading Quants and Data Analysts")
#v(6pt)
#entry("2020–2022", "Data Scientist / Analyst", "Nordea", note: "Investigating machine learning in finance.")
#v(6pt)
#entry("2019–2020", "Quantitative Analyst", "Nordea", note: "Predicting company fundamentals using deep learning; uncertainty estimation for neural networks.")
#v(6pt)
#entry("2018–2019", "Postdoc", "University of Copenhagen", note: "Lecturer in Theoretical Statistics.")
#v(6pt)
#entry("2015–2018", "PhD Candidate", "University of Copenhagen", note: "Teaching: Probabilistic Graphical Models; Differential Equations and Optimal Control Theory.")

#section[Education]
#entry("2015–2018", "PhD in Statistics", "University of Copenhagen", note: "Thesis: Quasi-stationary distributions in stochastic reaction networks.")
#v(6pt)
#entry("2014–2015", "MSc in Mathematical Modelling and Scientific Computing", "University of Oxford", note: "Thesis: Diffusive Transport in Complex Geometries.")
#v(6pt)
#entry("2011–2013", "Cand.scient. in Mathematics", "University of Copenhagen · study period at MIT, 2012", note: "Thesis: Teichmüller Theory and Dynamics (advisor: Nathalie Wahl).")
#v(6pt)
#entry("2008–2011", "BSc in Mathematics", "University of Copenhagen", note: "Thesis: Towards Seifert Fibrations.")

#section[Publications]
#pub("2025", "Journal", "Stationary measures of continuous-time Markov chains with applications to stochastic reaction networks", [*M. C. Hansen*, C. Wiuf, C. Xu], "Advances in Applied Probability 57(3), 1031–1067", doi: "10.1017/apr.2024.70")
#v(6pt)
#pub("2024", "Journal", "The asymptotic tails of limit distributions of continuous-time Markov chains", [C. Xu, *M. C. Hansen*, C. Wiuf], "Advances in Applied Probability 56(2), 693–734", doi: "10.1017/apr.2023.42")
#v(6pt)
#pub("2023", "Journal", "Full classification of dynamics for one-dimensional continuous-time Markov chains with polynomial transition rates", [C. Xu, *M. C. Hansen*, C. Wiuf], "Advances in Applied Probability 55(1), 321–355", doi: "10.1017/apr.2022.20")
#v(6pt)
#pub("2022", "Journal", "Structural classification of continuous-time Markov chains with applications", [C. Xu, *M. C. Hansen*, C. Wiuf], "Stochastics 94(7), 1003–1030", doi: "10.1080/17442508.2021.2017937")
#v(6pt)
#pub("2020", "Journal", "Existence of a unique quasi-stationary distribution in stochastic reaction networks", [*M. C. Hansen*, C. Wiuf], "Electronic Journal of Probability 25, 1–30", doi: "10.1214/20-EJP445")
#v(6pt)
#pub("2026", "Preprint", [Quasi-stationary distributions on #text(font: "DejaVu Sans", weight: "bold")[ℕ]], [C. Wiuf, C. Xu, *M. C. Hansen*], "arXiv:2612.12956")

#section[Skills]
#grid(columns: (2.8cm, 1fr), column-gutter: 10pt, row-gutter: 6pt,
  text(fill: muted)[Modelling], [Hierarchical models, Gaussian processes, MCMC/NUTS, variational inference, model comparison (LOO), causal inference],
  text(fill: muted)[Software], [Python, NumPyro, JAX, ArviZ, polars, plotly, Stan, Quarto, Git],
  text(fill: muted)[Languages], [Danish (native), English (fluent)],
)
