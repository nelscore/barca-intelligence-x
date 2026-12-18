# Portfolio kit

## LinkedIn project description

I built Barça Intelligence X to explore two questions. When does a complex model earn its place over Elo? How much can we infer about a player from a few appearances against one opponent?

I reconciled historical football data across project versions, built a PostgreSQL event pipeline, and evaluated nine model configurations with chronological validation. I also built an interactive scouting workflow that compares role-specific profiles under editable budget assumptions.

One finding changed how I would present a forecast to staff. A draw-sensitive rule caught 98 of 190 draws and raised macro F1. It also generated 223 false alerts. Reporting both counts gives a coach a clearer basis for deciding whether those reviews are worth the time.

[Explore the independent portfolio project](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/). Event research uses [StatsBomb Open Data](https://github.com/statsbomb/open-data). No affiliation with FC Barcelona.

## ATS résumé bullets

- Built Python and PostgreSQL ingestion pipelines for 4,244 La Liga matches and 268,088 events across 68 selected fixtures, with source checksums, duplicate controls and repeat-load tests.
- Compared nine outcome-model configurations using scikit-learn, XGBoost, chronological validation, log loss, multiclass Brier scores and class-level calibration. Tracked the selected model in MLflow.
- Deployed a nine-page football dashboard with shot maps, passing networks, player similarity and constrained shortlist optimization. Tested 380 hypothetical matchups through FastAPI.

## 90-second demonstration

| Time | Screen and narration |
|---|---|
| 0–15 s | Open Match Centre. “In April 2021 Barcelona lost 2–1 in Madrid despite a small xG lead. Let’s look at the shots behind that difference.” |
| 15–30 s | Focus a shot, switch to passing and zones. “These are recorded actions. Player positions here are average pass origins. They cannot show the defensive line between actions.” |
| 30–45 s | Open predictions and change the opponent. “Every combination uses the same historical date. Altering the matchup cannot change the fitted model.” |
| 45–60 s | Switch Model Lab from replay to later data. “XGBoost led one window. Elo led the next. The later sample is small and model selection took place earlier.” |
| 60–80 s | Open Recruitment, change creation to pressing and reduce budget. “Fit compares positional percentiles. The fees are editable assumptions. Zero budget can yield no feasible pair.” |
| 80–90 s | Show Methods. “Before making a recruitment decision, I would request full-season film and independent evidence on availability.” |

## Interview prompts

**What prevented leakage?** I computed features for the whole date before updating results. Changing all scores from a chosen date forward left that day's inputs unchanged. I fitted scalers inside training folds and separated tuning from replay.

**How do you handle promoted clubs?** An unseen team begins at 1500 Elo and neutral form. A returning team retains prior history. Long absences and missing lower-division evidence can distort early-season forecasts.

**Why can the draw detector improve without changing log loss?** It changes the decision rule after estimating probabilities. Log loss measures the unchanged probabilities. Macro F1 scores the resulting labels.

**Why keep Elo?** The validation winner trailed Elo by 0.00090 replay log loss. A date-block bootstrap interval crossed zero. I would collect timestamped future predictions before replacing a simple baseline.

**How would you defend a shortlist?** I would show who qualified, their minutes, the reference profile, cohort ranks, raw rates and the funding assumptions. All external players faced the same opponent. I would seek multiple opponents and investigate tactical instructions before calling the fit transferable.

**How do you prevent duplicate loads?** Match identity combines season and ordered teams. Event IDs and per-game sequence are unique. Existing source digests are compared on repeat loads. Corrections stop the transaction for review.

**What does the API actually compute?** The pipeline scores every eligible pair offline. The public Worker and local FastAPI implementation serve frozen results. Supporting arbitrary dates requires a versioned as-of feature store and new scoring checks.
