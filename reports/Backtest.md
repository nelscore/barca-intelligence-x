# Model cards · Who should earn a trial?

**Recommendation** Keep Elo as the operational benchmark. Use the validation-selected goal model as a research comparator. Neither has prospective evidence. A new experiment should register a cutoff, roster assumptions, scoring rules and timestamps before any fixture.

| Candidate | Fold 1 LL | Fold 2 LL | Validation LL | T | Replay LL | Brier | Macro F1 | Later LL | Later Brier | Later F1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Prior | 1.05321 | 1.07555 | 1.06438 | 1.00000 | 1.05980 | 0.63958 | 0.21226 | 1.04704 | 0.63115 | 0.21754 |
| Elo | 0.99833 | 0.96471 | 0.98152 | 1.00000 | 0.97717 | 0.57826 | 0.38947 | 0.93450 | 0.54946 | 0.39082 |
| Logit | 1.00240 | 0.95860 | 0.98050 | 1.00000 | 0.98350 | 0.58318 | 0.39864 | 0.98244 | 0.58105 | 0.39444 |
| Logit1 | 1.00042 | 0.96182 | 0.98112 | 1.15000 | 0.98452 | 0.58465 | 0.40518 | 0.98073 | 0.58007 | 0.41098 |
| Forest | 1.00802 | 0.96920 | 0.98861 | 1.00000 | 0.98101 | 0.58314 | 0.42737 | 0.99923 | 0.59469 | 0.34948 |
| XGB2 | 1.00103 | 0.97513 | 0.98808 | 1.00000 | 0.96957 | 0.57503 | 0.40519 | 0.98485 | 0.58285 | 0.39478 |
| XGB3 | 1.00810 | 0.97687 | 0.99249 | 1.00000 | 0.97020 | 0.57588 | 0.40959 | 0.99885 | 0.59109 | 0.35942 |
| Poisson | 0.99170 | 0.96791 | 0.97981 | 1.00000 | 0.97810 | 0.58040 | 0.39384 | 0.94644 | 0.56104 | 0.34493 |
| DC | 0.99696 | 0.95993 | 0.97844 | 0.85000 | 0.97807 | 0.57952 | 0.39384 | 0.95371 | 0.56474 | 0.34493 |

## Protocol

Walk forward with expanding training seasons from 2015/16. Fit through 2021/22 and score 2022/23, then fit through 2022/23 and score 2023/24. Both are tuning folds. Tune temperature on pooled validation log loss over 0.85, 1, 1.15 and 1.3 except the untouched prior. Fold scores use this pooled calibration. Select the lowest validation loss. Refit through 2023/24 once. Keep coefficients frozen for the 760 matches in 2024/25–2025/26 and the subsequent 64 through 20 September 2026. Update history after each complete match date. The 760 matches were seen in earlier project work. All windows are retrospective.

Natural log loss and the mean sum of three squared probability errors favor lower values. Macro F1 gives equal weight to each result class. Ten equal-width probability bands per class record count, mean forecast and event rate in dist/lab.json. Small bins have high sampling error.

## Features and candidate families

Elo starts at 1500, K=20 and 55 rating points for home advantage in the update. The Elo classifier learns a multinomial link on the rating difference. Prior uses training frequencies. The full models pair Elo difference with twelve inputs per side. Five-game PPG, scoring, conceding, win and clean-sheet rates, ten-game PPG and goal difference, season games, PPG and goal difference, venue PPG and league rest days. Windows span season boundaries except season and venue features. Default rest is seven days, capped at 30. Cup matches, availability and travel are absent. Empty history uses predefined neutral constants. No event xG enters pre-match training.

Logit compares C=0.1 and 1. Forest uses 180 trees and 16 observations per leaf. XGB2 and XGB3 compare depth two and three with 90 rounds, learning rate 0.04 and L2=6. Independent home and away Poisson regressions use alpha 0.1. Means clip to 0.15–5 and the score sum truncates at 19. DC uses the same means with a fixed low-score correction of −0.1. The correlation parameter was not estimated. DC wins validation narrowly. The DC minus Elo replay loss difference is +0.00090 with a paired date-block bootstrap 95% interval of −0.00790 to +0.01014 across 2,000 replicates. This does not establish an improvement. XGB2 led the replay and then trailed Elo. Selecting it after examining that replay would bias the comparison.

## Draw trade-off on 760 matches

A separate validation decision policy maximizes macro F1 over six draw multipliers from 1 to 1.75. It changes the chosen class only. Keep probabilities unchanged for calibration and log loss.

| Decision | Class | Support | Precision | Recall | F1 |
|---|---|---:|---:|---:|---:|
| Argmax | Home | 355 | 0.5635 | 0.8620 | 0.6815 |
| Argmax | Draw | 190 | 0.0000 | 0.0000 | 0.0000 |
| Argmax | Away | 215 | 0.4977 | 0.5023 | 0.5000 |
| Weighted | Home | 355 | 0.6492 | 0.5944 | 0.6206 |
| Weighted | Draw | 190 | 0.3053 | 0.5158 | 0.3836 |
| Weighted | Away | 215 | 0.5088 | 0.2698 | 0.3526 |

The multiplier of 1.75 takes macro F1 from 0.39384 to 0.45224. It captures 98 of 190 draws and creates 223 false draw alerts. Argmax caught zero. On the 64 later matches the weighted rule detects 8 of 12 draws with 23 false alerts. A staff review queue with limited capacity may prefer to skip the policy.

## Diagnostics

Native XGBoost TreeSHAP summaries explain uncalibrated XGB2 class margins, separately from the selected DC model. Contributions plus bias recover the raw margins, checked through softmax. The array has 824 fixtures × 3 classes × 26 terms including bias. Early 2026/27 mean games played is about 1.44 training SD below training for both sides. Much of that shift is mechanical season timing. Review matched rounds before inferring model decay.

In 418 Barça matches across eleven full seasons the average home advantage was 0.392 points per match. Paired season t-test against zero gives p=0.00558 and 95% CI [0.144, 0.641]. Pearson correlation of points with archived opponent Elo is −0.118 and the descriptive linear slope is −0.161 points per 100 Elo. Repeated opponents, season trends and schedule effects limit inference. Player bootstrap intervals are descriptive and do not resolve selection bias.

