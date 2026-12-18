# Barça Intelligence X | Decision review

[Nelsan Meher](https://www.linkedin.com/in/nelsan-analyst/) · [GitHub](https://github.com/nelscore) · Independent portfolio · Historical snapshot through 24 May 2026

What would a sporting director miss by looking only at Barcelona’s 94 points? What does an analyst miss by ranking forecasts on accuracy?

![Executive view](screenshots/executive1440.png)

## Executive summary

Across 418 league games, Barcelona earned 516 points at home and 434 away. In 2025/26 home points increased by 14 while away points fell by eight. Investigate the away attack and defence separately. The eleven selected Clásicos cannot explain a league-wide trend.

Across the 760 reused test games the validation-selected result model assigned reasonable probability mass to draws but never chose one as the most likely outcome. A decision rule tuned for macro F1 detected 47 draws at a cost of 108 false positives. Choose a rule based on what a wrong call costs.

## Kurzfassung

In elf Spielzeiten holte der FC Barcelona zu Hause 516 und auswärts 434 Punkte. 2025/26 stieg die Gesamtpunktzahl von 88 auf 94. Die starke Heimbilanz verdeckt einen Rückgang um acht Auswärtspunkte. Der Modellvergleich zeigt, warum die Prognosegüte und die Auswahl einer Entscheidung getrennt bewertet werden sollten. Bei einer höheren Gewichtung von Remis wurden 47 von 190 Unentschieden erkannt. Es entstanden 108 Fehlalarme.

## Run locally

Open dist/index.html to explore offline. For shareable filter URLs, serve the static directory over HTTP. Use a loopback address while reviewing.

~~~sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
~~~

Visit [the local dashboard](http://127.0.0.1:8000/). Select a bar to change season, then open Season race. Use Prediction lab for evaluation and Fixture archive for paired v2 / v1 forecasts. Season simulator uses five historical cutoffs. The Decision lab keeps spending assumptions independent from football probabilities.

## Reproduce from repository root

Linux, Python 3.12, Node 22 or later. A Python virtual environment is recommended. No API keys are required.

~~~sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python pipelines/build.py
python pipelines/workbook.py
python tests/verify.py
node tests/sim.cjs
python -m playwright install --with-deps chromium
python tests/ui.py
python pipelines/case.py
~~~

Set CHROME to use an existing Chromium executable. Chart screenshots and PDF are committed for review. The PDF uses the checked-in screenshots. The benchmark is version-locked to the included workbook. Any source or winner change requires review of the adapter, copy and reports.

## Evidence

- [Audit, data dictionary, methodology and deployment](docs/technical.md)
- [Evaluation and model card](reports/model.md) · [QA](reports/QA.md) · [Data quality](reports/quality.json)
- [Case study](dist/review.pdf) · [Recommendations](reports/decisions.md) · [Workbook](dist/management.xlsx)
- [Career materials](docs/Classic-portfolio.md) · [Interview bank](docs/interview.md)
- [File manifest](reports/changes.txt) · [Original case study](dist/Barca-Case-Study.pdf)

## Architecture

~~~mermaid
flowchart TD
 A[Workbook snapshot] --> B[Python validation]
 B --> C[SQLite team views]
 B --> D[Date ordered features]
 D --> E[Rolling validation]
 E --> F[Locked evaluation]
 F --> G[Static forecasts]
 C --> H[CSV and Excel]
 G --> I[Browser dashboard]
 J[StatsBomb extract] --> I
 I --> K[Simulation worker]
 L[New results] --> M[Isolated staging]
~~~

AI assistance was used for the audit, implementation, testing, explanations and preparation of this review. The project owner should independently reproduce and explain the work before presenting it. No club affiliation or operational deployment is implied. See LICENSE and docs/technical.md before redistribution.
