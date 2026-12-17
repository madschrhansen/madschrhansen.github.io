// CV in the style of the website. Edit, then build from the repository root with:
//   quarto typst compile --root . --font-path cv/fonts cv/cv.typ assets/cv.pdf

// ---- design tokens (same values as styles.css) ----
#let ink = rgb("#14171F")
#let body-c = rgb("#3A4150")
#let muted = rgb("#4A5160")
#let rule = rgb("#E2E5EB")
#let line-c = rgb("#C9CED8")
#let tint = rgb("#F6F7F9")
#let post = rgb("#1E3A8A")
#let prior = rgb("#0284C7")
#let post-tint = rgb("#E0E7FF")
#let serif = "Newsreader 16pt"
#let mono = "JetBrains Mono"

#set document(title: "Mads Christian Hansen · CV", author: "Mads Christian Hansen")
#set page(paper: "a4", margin: (x: 1.9cm, top: 1.7cm, bottom: 1.8cm),
  footer: context {
    set text(font: mono, size: 7pt, fill: muted)
    line(length: 100%, stroke: 0.5pt + rule)
    v(-2pt)
    [Mads Christian Hansen · CV #h(1fr) #link("https://madschrhansen.github.io")[madschrhansen.github.io] #h(1fr) #counter(page).display() / #counter(page).final().first()]
  })
#set text(font: "Inter", size: 9.5pt, fill: body-c, fallback: false)
#set strong(delta: 200)
#set par(leading: 0.58em, spacing: 0.55em)

#let mtext(size: 8pt, fill: muted, it) = text(font: mono, size: size, fill: fill, number-width: "tabular", it)
#let label(it) = text(size: 9pt, weight: "medium", fill: post, it)

// Section: small accent label, serif heading, ink rule on top of the list (as the about page timeline)
#let section(kicker, title) = {
  v(22pt)
  block(sticky: true, spacing: 0pt)[
    #grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
      text(font: serif, size: 17pt, weight: "regular", fill: ink, title), label(kicker))
    #v(3pt)
    #line(length: 100%, stroke: 0.8pt + ink)
  ]
}

// Logo tile: rounded white square with a hairline, like .r-tl img
#let logo(file) = box(width: 0.95cm, height: 0.95cm, radius: 6pt, stroke: 0.5pt + rule, fill: white, inset: 2.5pt,
  align(center + horizon, image("../assets/logos/" + file, width: 100%, height: 100%, fit: "contain")))
#let nologo = box(width: 0.95cm, height: 0.95cm)

#let headline(title, when) = grid(columns: (1fr, auto), column-gutter: 8pt, align: (left + bottom, right + bottom),
  text(size: 10.5pt, weight: "semibold", fill: ink, title), mtext(when))

// One organisation with one or more roles, each role a dot on a short vertical line
#let org(file, name, roles) = block(breakable: false, width: 100%, inset: (y: 10pt), spacing: 0pt, stroke: (bottom: 0.5pt + rule))[
  #grid(columns: (0.95cm, 1fr), column-gutter: 11pt,
    if file == none { nologo } else { logo(file) },
    {
      text(size: 9pt, fill: muted, name)
      v(3pt)
      for (i, r) in roles.enumerate() {
        if i > 0 { v(7pt) }
        headline(r.at(0), r.at(1))
        if r.len() > 2 and r.at(2) != none { v(1pt); text(size: 9pt, r.at(2)) }
      }
    })
]

#let chip(it, fill: white, stroke: rule, color: ink, font: "Inter", size: 8.5pt) = box(
  inset: (x: 7pt, y: 3.5pt), radius: 99pt, fill: fill, stroke: 0.5pt + stroke, text(font: font, size: size, fill: color, it))

#let pub(year, kind, title, authors, venue, doi: none) = block(breakable: false, width: 100%, inset: (y: 9pt), spacing: 0pt, stroke: (bottom: 0.5pt + rule))[
  #grid(columns: (1fr, 1.6cm), column-gutter: 12pt, align: (left, right + top),
    {
      text(size: 10pt, weight: "semibold", fill: ink, title)
      v(2pt)
      text(size: 8.8pt, fill: muted)[#authors · _#venue _]
      if doi != none { linebreak(); link("https://doi.org/" + doi, mtext(size: 7.5pt, fill: post)[doi:#doi]) }
    },
    { mtext(year); v(1pt); chip(kind, fill: post-tint, stroke: post-tint, color: post, font: mono, size: 6.5pt) })
]

// Forecast fan, the motif from the landing page: history line, then 50/90/99% bands
#let fan(w: 5.2cm, h: 2.1cm) = {
  let nh = 26
  let nf = 18
  let n = nh + nf
  let base(t) = 0.5 + 0.17 * calc.sin(t * 2 * calc.pi / 12) + 0.004 * t
  let noise(t) = 0.035 * calc.sin(t * 1.9) + 0.02 * calc.sin(t * 3.7 + 1)
  let x(t) = w * t / (n - 1)
  let y(v) = h * (1 - v)
  let band(z, fill) = {
    let up = range(nh - 1, n).map(t => (x(t), y(base(t) + z * 0.045 * calc.sqrt(t - nh + 1.2))))
    let lo = range(nh - 1, n).rev().map(t => (x(t), y(base(t) - z * 0.045 * calc.sqrt(t - nh + 1.2))))
    place(polygon(fill: fill, stroke: none, ..up, ..lo))
  }
  box(width: w, height: h, {
    band(2.6, post.transparentize(90%))
    band(1.65, post.transparentize(82%))
    band(0.67, post.transparentize(70%))
    let poly(pts, stroke) = place(curve(stroke: stroke, curve.move(pts.first()), ..pts.slice(1).map(p => curve.line(p))))
    poly(range(nh - 1, n).map(t => (x(t), y(base(t)))), (paint: post, thickness: 0.9pt, dash: "dashed"))
    poly(range(0, nh).map(t => (x(t), y(base(t) + noise(t)))), 1.1pt + ink)
    place(line(start: (x(nh - 1), 0pt), end: (x(nh - 1), h), stroke: (paint: line-c, thickness: 0.5pt, dash: "dotted")))
  })
}

// ---- header ----
#grid(columns: (1fr, auto), column-gutter: 16pt, align: (left + bottom, right + bottom),
  [
    #box(baseline: 1.5pt, curve(stroke: 1.4pt + post,
      curve.move((0pt, 9.5pt)), curve.cubic((3.6pt, 9.5pt), (4pt, 0.5pt), (7pt, 0.5pt)),
      curve.cubic((10pt, 0.5pt), (10.4pt, 9.5pt), (14pt, 9.5pt))))
    #h(5pt) #label[Applied Statistician · Copenhagen]
    #v(6pt)
    #text(font: serif, size: 30pt, fill: ink, tracking: -0.01em)[Mads Christian Hansen]
    #v(-2pt)
    #text(font: serif, size: 13pt, style: "italic", fill: muted)[Pure mathematics, applied statistics, real decisions.]
  ],
  fan(),
)
#v(12pt)
#{
  set text(font: mono, size: 7.8pt, fill: muted)
  let sep = text(fill: line-c)[ #h(3pt)/#h(3pt) ]
  [#link("mailto:madschrhansen@proton.me")[madschrhansen\@proton.me]#sep#link("https://madschrhansen.github.io")[madschrhansen.github.io]#sep#link("https://www.linkedin.com/in/madschansen")[LinkedIn]#sep#link("https://github.com/madschrhansen")[GitHub]#sep#link("https://scholar.google.com/citations?user=tW1IiNUAAAAJ")[Google Scholar]]
}

#v(16pt)
#block(width: 100%, fill: tint, stroke: 0.5pt + rule, radius: 8pt, inset: (x: 15pt, y: 13pt))[
  #mtext(size: 7.5pt, fill: prior)[IN SHORT]
  #v(1pt)
  #text(size: 10pt, fill: ink)[Senior AI/ML Scientist at A.P. Moller – Maersk, working on forecasting and applied machine learning, with a background in mathematical statistics and stochastic processes. Previously quantitative analyst and data scientist at Nordea, and PhD and postdoc at the University of Copenhagen. I write about Bayesian data analysis with NumPyro, ArviZ and Quarto.]
]

#section[Work][Experience]
#org("maersk.png", "A.P. Moller – Maersk · Copenhagen", (
  ("Senior AI/ML Scientist", "2025–now", "Data & Analytics."),
  ("Data Scientist", "2022–2025", "Forecasting."),
))
#org("nordea.png", "Nordea", (
  ("Data Scientist / Senior Analyst", "2022", "e-Trading Quants and Data Analysts."),
  ("Data Scientist / Analyst", "2020–2022", "Investigating machine learning in finance."),
  ("Quantitative Analyst", "2019–2020", "Predicting company fundamentals using deep learning; uncertainty estimation for neural networks."),
))
#org("ku.png", "University of Copenhagen", (
  ("Postdoc", "2018–2019", "Lecturer in Theoretical Statistics."),
  ("PhD Candidate", "2015–2018", "Teaching: Probabilistic Graphical Models; Differential Equations and Optimal Control Theory."),
))

#section[Studies][Education]
#org("ku.png", "University of Copenhagen · with a research stay at UC Davis", (
  ("PhD in Statistics", "2015–2018", "Thesis: Quasi-stationary distributions in stochastic reaction networks."),
))
#org("oxford.png", "University of Oxford", (
  ("MSc in Mathematical Modelling and Scientific Computing", "2014–2015", "Thesis: Diffusive Transport in Complex Geometries."),
))
#org("ku.png", "University of Copenhagen · study period at MIT, 2012", (
  ("Cand.scient. in Mathematics", "2011–2013", "Thesis: Teichmüller Theory and Dynamics (advisor: Nathalie Wahl)."),
  ("BSc in Mathematics", "2008–2011", "Thesis: Towards Seifert Fibrations."),
))

#section[Research][Publications]
#pub("2026", "Preprint", [Quasi-stationary distributions on #text(font: "DejaVu Sans", weight: "bold")[ℕ]], [C. Wiuf, C. Xu, *M. C. Hansen*], "arXiv:2612.12956")
#pub("2025", "Journal", "Stationary measures of continuous-time Markov chains with applications to stochastic reaction networks", [*M. C. Hansen*, C. Wiuf, C. Xu], "Advances in Applied Probability 57(3), 1031–1067", doi: "10.1017/apr.2024.70")
#pub("2024", "Journal", "The asymptotic tails of limit distributions of continuous-time Markov chains", [C. Xu, *M. C. Hansen*, C. Wiuf], "Advances in Applied Probability 56(2), 693–734", doi: "10.1017/apr.2023.42")
#pub("2023", "Journal", "Full classification of dynamics for one-dimensional continuous-time Markov chains with polynomial transition rates", [C. Xu, *M. C. Hansen*, C. Wiuf], "Advances in Applied Probability 55(1), 321–355", doi: "10.1017/apr.2022.20")
#pub("2022", "Journal", "Structural classification of continuous-time Markov chains with applications", [C. Xu, *M. C. Hansen*, C. Wiuf], "Stochastics 94(7), 1003–1030", doi: "10.1080/17442508.2021.2017937")
#pub("2020", "Journal", "Existence of a unique quasi-stationary distribution in stochastic reaction networks", [*M. C. Hansen*, C. Wiuf], "Electronic Journal of Probability 25, 1–30", doi: "10.1214/20-EJP445")

#section[Toolbox][Skills]
#let skillrow(name, items) = block(breakable: false, width: 100%, inset: (y: 9pt), spacing: 0pt, stroke: (bottom: 0.5pt + rule),
  grid(columns: (2.4cm, 1fr), column-gutter: 11pt, align: (left + top, left), row-gutter: 0pt,
    pad(top: 3.5pt, text(size: 9pt, weight: "medium", fill: muted, name)),
    par(leading: 0.9em, items.map(chip).join(h(4pt)))))
#skillrow("Modelling", ("Hierarchical models", "Gaussian processes", "MCMC / NUTS", "Variational inference", "Model comparison (LOO)", "Causal inference"))
#skillrow("Software", ("Python", "NumPyro", "JAX", "ArviZ", "polars", "plotly", "Stan", "Quarto", "Git"))
#skillrow("Languages", ("Danish (native)", "English (fluent)"))
