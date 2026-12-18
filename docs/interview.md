# Interview practice | 50 questions and answers

## Audit and SQL

1. **What decision starts the project?** Where to spend analysis time after a six-point improvement. Away performance is the priority.
2. **Where was the full league?** The Clean_Data worksheet contains 4,180 records. The public club CSV contains 418.
3. **How do you validate league size?** Twenty teams play 19 opponents twice. Dividing by two teams per fixture gives 380 games per season.
4. **What defines a unique fixture?** Season, home and away team for this double round robin. A separate match ID supports joins.
5. **Why expand each fixture?** Two rows allow uniform club-perspective metrics regardless of venue.
6. **How many team rows exist?** 8,360. Counting them as league games would double the total.
7. **How do you derive points?** A positive scoring margin earns three, a tie one and a defeat zero.
8. **What catches a reversed score?** Compare outcome codes to goal signs, then compare Barça goals and venue row by row against the two extracts.
9. **Why is a date check needed?** Duplicate team appearances on one date could invalidate a rolling feature or fixture count.
10. **Where do you use LAG?** In variance, comparing each venue’s points against the previous season.
11. **Where does LEAD belong?** In a reporting view that displays the next opponent. The model never reads that view.
12. **What does rank mean in leaders?** Ranking by points alone. A title simulation also needs competition tie-breaks.
13. **Why index three fixture columns?** The unique index enforces business identity. No timing improvement was measured.
14. **How do repeated loads behave?** Identical staged results are skipped. A conflicting result aborts the transaction.
15. **How would you reconcile a renamed club?** Maintain a reviewed mapping to a stable team ID with effective dates before combining sources.

## Performance and events

16. **What is the historical home advantage?** The home versus away difference is 82 points over 209 games per venue, about 0.39 PPG.
17. **Does this establish crowd effects?** No. Venue combines travel, scheduling and many other factors.
18. **How did away production change?** Goals scored moved from 50 to 38 and concessions from 19 to 26.
19. **Which opponent was hardest historically?** Real Madrid, with 33 points from 22 meetings for Barcelona.
20. **Why do some totals show only 11 Clásicos?** Eleven have detailed event data. Twenty-two have league results.
21. **What does shot xG mean?** A provider estimate of scoring probability for a recorded chance.
22. **Why avoid season xG?** Extrapolating from one rivalry would introduce strong selection bias.
23. **What are freeze frames?** Available player positions at the shot. They do not capture continuous movement.
24. **How many shots lack those positions?** Two of 317 have empty position lists.
25. **Can passing pairs reveal possession structure?** They reveal selected combinations. Full possessions and unobserved passes cannot be reconstructed.
26. **Why avoid non-penalty xG?** This extract lacks a reliable penalty identifier. Location alone is insufficient.
27. **Can the scout screen recommend a signing?** It compares observed shot profiles only. Minutes, roles, fees and broader samples are missing.

## Forecasting

28. **Why use chronological folds?** Future matches cannot train earlier predictions without creating an unrealistic evaluation.
29. **What is the first training window?** Seven seasons beginning in 2015/16, or 2,660 games.
30. **How is leakage tested?** Change a date and later outcomes, then check that the features through the first changed match remain identical.
31. **Why seven inputs?** They can be recreated from dated scores. The legacy set of 39 is undocumented.
32. **What does Elo add?** A persistent strength gap updated by the difference between actual and expected results.
33. **How do you handle cold starts?** Start at 1500 Elo and smooth rolling averages with three pseudo-games.
34. **What is the historical baseline?** Always predicting home gives 355 correct out of 760.
35. **Why use an empirical prior too?** It offers nonzero probabilities for all three results and a meaningful probability baseline.
36. **What is the Poisson assumption?** Conditional on estimated rates, goals are independent counts. Match state can break that assumption.
37. **What is simplified about Dixon–Coles here?** A fixed grid adjusts low-score probabilities after regression. There is no joint time-weighted likelihood fit.
38. **How was calibration applied?** Normalize probabilities raised to inverse temperature and select the temperature using rolling validation loss.
39. **Why log loss?** It scores the probability given to the actual result and heavily penalizes confident mistakes.
40. **What is multiclass Brier?** The mean sum of squared differences from one-hot outcomes.
41. **Why did argmax miss all draws?** A draw can have a plausible 27% chance while another outcome always has more.
42. **What did the draw rule change?** Only the decision score for draws. The probability distribution stays intact.
43. **What was the price?** There were 108 false draw alerts and 52.2% overall accuracy versus 53.7% under argmax.
44. **Why keep XGBoost as a challenger?** Its better test loss was learned after locking the model. Switching would use test information.
45. **Which method does SHAP explain?** XGBoost. The selected scoring model exposes its own log-rate contributions.
46. **Is 760 an untouched sample?** No. Previous project results had already been seen. A future evaluation needs timestamped predictions.

## Simulation and controlling

47. **Why simulate every club?** Barcelona’s rank depends on opponents playing one another and their head-to-head records.
48. **How is replay reproducible?** Freeze state at the selected date, use a fixed fixture order, a seeded generator and 10,000 trials.
49. **What is the remaining tie limitation?** Missing fair-play and further tie data are replaced by a seeded draw, counted on screen.
50. **How does a €60m transfer affect a five-year example?** It uses €60m fee capacity upfront and €12m annual amortization before wages under the stated assumptions.
