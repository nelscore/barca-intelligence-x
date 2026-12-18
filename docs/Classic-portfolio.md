# Career materials | Nelsan Meher

## Resume bullets

- Reconciled 4,180 La Liga results across 11 seasons using Python and SQLite, validating 418 FC Barcelona records against CSV and JavaScript extracts.
- Evaluated ten forecast variants with rolling validation and a 760-match retrospective test, measuring calibration, log loss, macro F1 and class-specific recall.
- Built a seeded 10,000-season simulator and interactive management dashboard, separating sporting scenarios from hypothetical transfer cash and amortization assumptions.

## LinkedIn project description

Barça Intelligence X explores how a football analyst might explain results and support decisions under uncertainty. The project connects a validated match ledger, SQL views, chronological forecasting, simulation, a shot explorer and an Excel planning workbook. Its clearest finding is that a six-point season improvement concealed an eight-point decline away from home. The repository documents the prior benchmark, the limits of the available evidence and reproducible tests. Independent, AI-assisted portfolio work.

## LinkedIn launch draft

Barcelona improved by six points. So why would I start my review with away games?

The home record added 14 points. Away results gave eight back. That split is the first thing I would show a sporting director.

I found a second blind spot while rebuilding the forecasts. The validation winner got 53.7% of outcomes right but never selected a draw. A different decision rule caught 47 of 190 draws and generated 108 false alarms. Which error matters more depends on the decision.

Barça Intelligence X is my AI-assisted portfolio project in Python, SQL, Excel and football analytics. The 760-match test period had already appeared in the earlier project, so I describe the results as retrospective.

What metric would you put first in a pre-match briefing?

#DataAnalytics #FootballAnalytics #BusinessIntelligence

## Two-minute demonstration

**0:00–0:25** Open Overview. “Barcelona finished with 94 points. The headline hides an important change. Home results added 14 points, away results cost eight. I can click a season or select away games to reconstruct that story.”

**0:25–0:45** Filter to Away and open a score. “The attack scored 12 fewer goals on the road. The defence conceded seven more. That tells me where to investigate. It cannot tell me whether tactics changed.”

**0:45–1:05** Open Match centre. “These are recorded attempts from selected Clásicos. Watch the cumulative expected goals and select a shot to see the available player positions. Two shots lack those positions. The display never fills the gaps with invented players.”

**1:05–1:30** Open Prediction lab. “I selected a model using chronological validation. The standard rule missed every draw. This second rule found 47 and triggered 108 false alarms. I would discuss those costs before recommending either rule.”

**1:30–1:50** Select the December replay. “With seed 17, the model simulates 209 remaining fixtures in each of 10,000 seasons. Watch the distribution change when I adjust scoring. These are conditional estimates.”

**1:50–2:00** Open Finance. “The fee hits the budget now, while the annual cost is spread. No unsupported formula turns spending into points.”

## Five-minute technical interview walkthrough

**Minute 1 · Audit and grain.** “I began with an existing static project. The website showed Barcelona results, a shot archive and historical model comparisons. The full league was available inside the workbook. That mattered because a model trained only on Barcelona would face a very different distribution of outcomes. I inspected the raw and clean sheets, retained the original branch, and used the clean league table as the frozen input. One match creates two team records. In SQL I reverse the goals and opponent for the away team. My first reconciliation checks are 4,180 unique match IDs, 8,360 team perspectives and 418 Barcelona rows. I compare the actual rows with two other extracts. Matching totals alone could hide swapped fixtures.” Show warehouse.sql.

**Minute 2 · Timing.** “All inputs are calculated before updating any game played on that date. I use the Elo gap and two sets of three rolling statistics. With fewer than ten prior games, I shrink the means with three pseudo-games. A promoted team starts with a neutral rating when unseen. Returning teams may carry old information. For validation I refit at season boundaries, predicting one complete season at a time. During evaluation I update past form after results become available, while coefficients stay fixed. The simulator has a different information set. It freezes the entire state at the selected date. Letting later actual results update those future fixtures would leak the answer.” Show the feature perturbation test.

**Minute 3 · Selection.** “I wanted predicted probabilities so I chose validation log loss. Home-only accuracy is a useful sanity check, but its zero probabilities make it a terrible forecast. The comparison includes a historical prior, Elo, logistic models, trees and scoring models. I estimate home and away goal rates with regularized regressions, apply a low-score adjustment and compare temperatures. The adjustment is simplified. I did not fit a full time-decayed Dixon–Coles likelihood. The lowest rolling validation loss was 0.9802. XGBoost scored better on the later test. Choosing it based on that result would change the test into a tuning set.” Show the candidate table.

**Minute 4 · Decisions.** “A draw can carry 27% probability yet never be the maximum. The calibration table separates that issue from a bad probability estimate. I also searched a small grid of draw multipliers using validation macro F1. It changes which label wins without changing the probabilities. The adjusted test recall is 24.7%. Its precision is only 30.3%. I would ask the stakeholder what happens after a draw alert. The answer determines whether 108 false alarms are tolerable. I also distinguish explanations. TreeSHAP describes XGBoost. The selected model shows contributions to the log scoring rates.” Open a fixture.

**Minute 5 · Delivery and limitations.** “The simulation runs in a browser worker. It covers every open league match. Head-to-head comparisons use simulated results and completed matches. The final fair-play fallback is approximate. Ten thousand trials reduce sampling noise but cannot fix misspecified rates. The budget module has a separate risk model. I can show how a transfer changes cash headroom and annual amortization, but I cannot infer football impact without player evidence. Browser checks cover both language modes at three widths. My next validation milestone would be timestamped forecasts on genuinely unseen matches. Before release I would review asset permissions, finish language and accessibility testing, and monitor data freshness.”
