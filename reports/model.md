# Model card | 3-way league results

Intended for historical probability research. No betting, live prediction or operational reliability claim. Rows represent La Liga fixtures. H/D/A always use the home team's perspective. Barça scenario outputs reverse H/A when away.

## Experimental design

Use 2015/16–2021/22 for the first fit. Expand by one season for the second fit. Predict 2022/23 and 2023/24 respectively. Within each fold update features only after the entire match date. Select on pooled validation log loss. Refit on nine seasons through 2023/24. Freeze coefficients and update team states date by date for the next 760 fixtures through May 2026. The original dashboard had already shown results for this period. The exercise is a retrospective backtest. No additional untouched season was available.

Seven features replace the unverifiable 39-input description. Use Elo difference divided by 400 and each team's goals scored, conceded and points in its previous ten matches. Add three pseudo-games at 1.35 for each mean to shrink cold starts. Elo starts at 1500, K=20, with a fixed 55-point home adjustment, without season reset. Returning teams can carry stale state. Features skip absences and do not use odds, lineups, injuries or future fixtures.

The home-only rule is deterministic. Its finite log loss below reflects machine-epsilon clipping. Prior uses training frequencies. Elo fits a logistic mapping on the dynamic rating gap. Standard and balanced logistic models test class weighting. Forest uses 180 trees with minimum leaf 14. XGBoost uses depth two and 80 rounds. Two standardized Poisson regressions model home and away goals, alpha 0.1, with rates bounded between 0.15 and 5. Sum score probabilities through 19 goals with residual assigned to away. The Dixon–Coles variants apply the low-score correction to outcome masses with fixed candidate rho values. They are a simplified plug-in correction, without joint attack/defence maximum-likelihood estimation or time decay.

For each candidate choose temperature in 0.85, 1, 1.15, 1.3 on rolling validation. Raise probabilities to 1/T and normalize. Use validation macro F1 for a separate draw multiplier from 1 to 1.75 in steps of 0.15. This changes the argmax only. The validation loss is also used for selection and may be optimistic. No tree hyperparameter sweep was performed.

## Comparison

|Candidate|Raw validation loss|Calibrated validation loss|Test loss|Brier|Accuracy|Macro F1|Draw recall|
|---|---:|---:|---:|---:|---:|---:|---:|
|Home|19.4920|19.4920|19.2075|1.0658|46.7%|0.212|0.0%|
|Prior|1.0644|1.0644|1.0598|0.6396|46.7%|0.212|0.0%|
|Elo|0.9815|0.9815|0.9772|0.5783|53.8%|0.389|0.0%|
|Logit|0.9822|0.9822|0.9759|0.5777|54.2%|0.398|1.1%|
|Balanced|1.0119|1.0119|1.0115|0.6003|50.4%|0.479|33.2%|
|Forest|0.9874|0.9874|0.9823|0.5831|53.6%|0.411|3.7%|
|XGBoost|0.9860|0.9860|0.9721|0.5768|54.5%|0.404|1.1%|
|Poisson|0.9817|0.9817|0.9760|0.5791|53.7%|0.388|0.0%|
|DC -0.04|0.9809|0.9809|0.9756|0.5788|53.7%|0.388|0.0%|
|DC -0.1|0.9806|0.9802|0.9751|0.5778|53.7%|0.388|0.0%|

## Interpretation

The selected DC −0.10 variant used T=0.85. Its two test-season losses were 0.9732 and 0.9771. The difference warrants monitoring across further seasons. A match-level bootstrap with 3,000 resamples gave 50.3–57.2% accuracy. Dependence and model selection uncertainty are excluded. No significant improvement over the historical forest is established. XGBoost has the lowest new test loss. It remains a challenger because validation determined selection. Under limited data, lower-variance, constrained models can generalize well.

The old forest called 11 draws and got four correct. It sent 128 actual draws to home wins and 58 to away wins. It is impossible to diagnose its training code directly. For the new selected model, 592/760 draw forecasts fall in the 20–30% bin, averaging 26.6% compared with 27.7% observed. Draw probability never wins a three-way argmax. Weighting the draw decision by 1.45 lifts recall to 24.7% and macro F1 to 0.461 at 52.2% accuracy. Precision is 30.3%. Whether the extra 108 false positives are acceptable is a decision for the analyst.

Rows are actual H/D/A and columns predicted H/D/A.

|Actual|Standard H|D|A|Adjusted H|D|A|
|---|---:|---:|---:|---:|---:|---:|
|Home|302|0|53|267|55|33|
|Draw|131|0|59|100|47|43|
|Away|109|0|106|79|53|83|

Log loss is mean negative log probability of the true class. Brier is the mean sum of squared class errors. Precision divides true positives by calls, recall by actual positives. F1 is their harmonic mean and macro F1 averages the three class scores. Zero denominators return zero. See dist/evaluation.json for all per-class metrics, confusion matrices, draw reliability bins, forest impurity importance and XGBoost mean absolute SHAP values. reports/xgb_contrib.npy is ordered as the 760 test matches × three raw class margins × seven features plus bias. Elo gap dominates the XGBoost home logit at mean absolute contribution 0.308. These SHAP values cannot explain the selected scoring model. That model's own scoring-rate contributions appear in the fixture view.
