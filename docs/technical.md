# Technical review

## Baseline and release

The checked-out source at 513de66 contained 28 tracked files, including hosting metadata, static HTML/CSS/JS, two JS datasets, 51 SQL examples, two CSVs, an Excel workbook, a PDF and assets. There was no original training pipeline, MLflow store, API, dbt project, Power Query script or PBIX. The Power BI and backend claims in the original Data Room were unsupported by this repository. UI calculations and event rendering are real. The historical matchup probabilities, SHAP values and comparisons were saved outputs. The archive is preserved and labelled.

All changes are on local review history. To inspect or recover the base from the bundled history, from the extracted delivery directory run:

~~~sh
git clone -b review history.bundle review-source
cd review-source
git switch -c restore origin/original-513de66
~~~

Return with git switch review. Never publish the history bundle, source package or staging database as a web root. For a private review serve dist only. After owner approval, verify asset permissions, run the README checks on the target host, then deploy dist as a static directory with a default index.html. Permit same-origin scripts, existing inline handlers and blob workers. Test actual HTTP responses, language and exports before switching traffic. Roll back to the previous release or deploy dist from 513de66. No live site, source remote, GitHub repository or schedule was updated.

## Audit findings

- 4,180 rows, eleven 380-game seasons and 31 distinct clubs. Every season contains 20 teams with 19 home and 19 away games. All outcomes agree with goals. Ordered fixture keys and match IDs are unique. No missing Clean_Data cells. Latest match is 2026-05-24. See reports/quality.json for the canonical CSV digest. This is a dated snapshot, not a live feed.
- 418 Barça rows reconcile between SQL, CSV and data.js. 294 wins, 68 draws, 56 defeats, 1,002 goals for, 384 against. The original PDF home gap is (516−434)/209 = 0.3923. No independent match-by-match upstream verification was performed.
- Six legacy methods × two splits. Each matrix has 760 observations and matches class counts, accuracy and macro F1. The forest got 401 correct, the baseline 355. The reported 39 inputs, original leakage controls, predicted probabilities, Brier and log loss cannot be independently recovered from aggregated calibration summaries.
- The old model view printed the test draw count on validation. The new label reports 2/196 on validation and 4/190 on test. Archived SQL query 36 uses goal difference in place of competition rules. Query 50 credits tied probability maxima. Both carry warnings. The original SQL requires missing tables. sql/warehouse.sql is the executed SQLite alternative.
- The old archive placed team and pitch controls in a shared selector. Their state is now isolated. Empty CSV exports are guarded. The new archive adds a separately labelled result forecast and its scoring-rate decomposition. Old numbers are unchanged.
- The existing workbook's Pivot_Reports sheet mixes precomputed totals with formulas. Its name alone does not establish a native PivotTable. The management companion includes cached formulas, a linked stacked chart, editable assumptions and validation. Import.pq is a separate M function. Invoke it on reports/teams.csv and name the table Matches, then add Measures.dax measures individually. Use a team slicer and drill through by match_id. Native Excel pivots, embedded Power Query, a PBIX, field parameters and a deployed BI service are outside this build.

## Data model

~~~mermaid
erDiagram
 FACT_MATCHES ||--|{ FACT_TEAM_MATCH : expands
 DIM_TEAM ||--o{ FACT_TEAM_MATCH : plays
 FACT_MATCHES ||--o{ BACKTEST : evaluates
 FACT_TEAM_MATCH ||--o| BARCA : filters
~~~

| Asset | Grain and meaning |
|---|---|
| Clean_Data → fact_matches | One match_id. season is start year, played is ISO date, home and away name the teams, hg and ag are final goals, outcome 0/1/2 means H/D/A, source is import label. |
| dim_team | Distinct club name. Valid within this snapshot only. |
| fact_team_match | One match_id and team. venue 1 home, 0 away. gf, ga from club perspective, margin = gf−ga. points = 3/1/0. |
| review → reports/teams.csv | Same grain. form is mean points over up to five previous matches. next_opponent is retrospective. Neither is sent to training. |
| variance → venue.csv | Season and venue totals, PPG and change from preceding season. |
| leaders → points.csv | Club-season rank by points only, ties share rank. |
| data.js | B club records, M legacy metrics, S fixture scenarios, T and P single-game subsets, C confusion matrices. |
| events.js | Match and ordered shot index. StatsBomb attack coordinates on 120 × 80 pitch, xG, finish, player snapshots and supplied pass sequences. 315 of 317 shots have nonempty position lists. The perspective projection and straight connecting lines are schematic. No continuous tracking, reliable penalty flag or complete event stream. |
| backtest.csv | id × variant, actual class and home, draw, away probabilities. 760 matches × 10 variants. |
| scenarios.js | One fictional home/away pairing per current opponent and venue at end of 2025/26. Regression intercept and standardized input contributions in log-goal units. |
| research.js | Evaluation copy, team index and replay rows by cutoff. Future scores are null, with two pre-cutoff Poisson rates. |
| stage / imports | Season, home and away identify an incoming result. Version is the SHA-256 of the input bytes. No automatic join with historic club names. |

## Metric definitions

- Executive selection uses B filtered by season and venue. Wins/draws/losses count points equal to 3/1/0. Win rate and clean sheets divide wins and matches with ga=0 by selected games. PPG divides total points by matches. Goal difference sums gf−ga. Deltas compare the same venue in the previous season, except the race which uses its chosen comparison. Venue bars always show both. Form follows chronological order. Toughest opponents minimize filtered PPG with ties displayed.
- Shot xG is the provider estimate. Running xG sums attempts through each event. On-target uses Goal, Saved and Saved To Post. Pass completion divides completed by attempted passes in the supplied team aggregates. The passing network displays supplied leading pairs at mean origins. Scouting distance is w times the absolute xG/shot gap plus (1−w) times the conversion gap, with conversion equal to goals/shots. Only candidate shot counts are thresholded. Position, minutes, market values and contracts are unavailable. Avoid recruitment conclusions.
- Replay samples independent goal counts for every remaining fixture from two Poisson regressions. The base is the evaluated Poisson candidate. It is separate from the calibrated result classifier. Home, Barça and total scoring multipliers multiply applicable means. An override forces one selected score. The league table awards 3/1/0. Two-way ties use head-to-head goal difference. Larger groups first use mini-league points, then mini-league goal difference. Overall goal difference and goals for follow. Reduced groups restart. Seeded random order replaces unavailable fair-play and further resolution. Only the group containing Barça needs sorting. Title, top four, above rival, target and fixture win are event counts / 10,000. Position and points are means. P05/P95 are empirical quantiles. The histogram range is observed. Dates reflect retrospective schedule knowledge. No future results enter rate fitting or league points. Error from parameter choice can dominate sampling error.
- Annual balance = assumed revenue − existing costs − incremental wages − fee / years. Fee headroom = fee budget − fee. Break-even revenue equals annual costs including wages and amortization. No liquidity, taxes, accounting approval or regulatory claim. Published values are club disclosures in €m. Per-game benchmarking divides domestic totals by games, without league-strength adjustment. There is no mapping from money to wins.

## Sources and boundaries

- [OpenFootball](https://github.com/openfootball/football.json) and [Spain](https://github.com/openfootball/espana) via the existing project, public-domain results. Preserve the snapshot hash and review any corrections.
- [StatsBomb Open Data](https://github.com/statsbomb/open-data) via the existing extract. Keep name, attribution, logo and event links. Check provider terms for the intended redistribution. Club marks remain third-party assets. [Messi photo by Jeroen Bennink](https://commons.wikimedia.org/wiki/File:Lionel_Messi,_2011.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped and tinted in browser. Font notices are retained in dist.
- [Barcelona disclosure](https://www.fcbarcelona.com/en/club/news/4377638/fc-barcelona-confirms-its-economic-recovery), [Bayern turnover](https://fcbayern.com/en/news/2025/11/fc-bayern-with-new-record-turnover-for-2024-25-season), [Bundesliga table](https://www.bundesliga.com/en/bundesliga/table/2024-2025), [RFEF rules, Art. 29](https://rfef.es/sites/default/files/2025-11/20251112_Reglamento_de_Competiciones_2025.pdf#page=30). Manually entered 2024/25 comparator values and 2025/26 budget references are frozen. No automated financial scrape.

## Refresh path

Run python pipelines/ingest.py input.json 2026 against an authorized OpenFootball season file. Repeated loads into the same SQLite file skip identical games. Missing final scores are skipped. Corrections abort the transaction. The optional GitHub workflow stages a fresh artifact weekly in a configured repository. It has not run here. A fresh runner starts a fresh database. Check source availability, date age, team aliases and postponed matches before combining snapshots. The frozen 11-season dashboard is deliberately separate. For a prospective test, timestamp the model and predictions before kickoff and quarantine unseen results until the planned evaluation date. No remote training service is needed.
