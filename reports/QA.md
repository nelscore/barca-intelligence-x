# QA | Review edition

Evidence is local to this release. Reproduction commands are in README.md. See checks.txt and browser.txt for run output.

| Status | Check | Evidence or limit |
|---|---|---|
| PASS | Snapshot integrity | 4,180 matches, 31 clubs, zero missing cells and duplicate fixture keys. Each team has 38 games and 19 home fixtures per season. |
| PASS | SQL consistency | 418 club rows matched CSV and JS on ID, date, team, opponent, venue, goals and points. SQL views and window functions executed in SQLite. |
| PASS | Historical accuracy and macro F1 | Recomputed from all 12 matrices. Test baseline 355/760 and forest 401/760. |
| NOT TESTED | Original training and probability lineage | Missing original 39-feature implementation, source predictions and PostgreSQL schema. No legacy leakage guarantee. |
| PASS | Forecast regeneration | Second build had identical SHA-256 values for evaluation, backtest, research and scenario outputs. |
| PASS | Model checks | Test IDs, labels, class metrics, confusion, calibration bins, log loss, Brier and probability constraints tested across 7,600 rows. 38 new fixture forecast sums tested. |
| PASS | Date isolation | Perturbed results from record 3,601 onward. Earlier and first changed pre-match features were identical. No future scores in open replay rows. |
| PASS | Replay | Five cutoffs with 380 fixtures each, 10,000 trials per date. December deep equality, end season 94 points and first place. Head-to-head overrides overall GD in two-team test. |
| NOT TESTED | Exhaustive competition rules | No independent multi-way tie audit or actual fair-play values. |
| PASS | Staging | 30 rows then zero additions on repeat. A changed result was rejected. |
| PASS | Navigation and layouts | 14 routes × 3 widths × 2 languages in Chromium. No body overflow or recorded console errors. Active theme switch and language reload exercised. |
| PASS | Filters and empty states | 11 × 3 executive points, 11 games × 3 pitch modes, 4 statistics tabs, representative event and search filters, 38 v2 fixture pairings, validation switch, scenario overrides, budget and empty candidate list. |
| PASS | Downloads | Filtered club and shot CSV files saved during tests. All Export Centre targets returned nonempty responses. Workbook cached totals and chart checked. Four-page PDF rendered for visual inspection. |
| PASS | Attribution | Original footer, source links and font notices retained. Finance and comparator links added. |
| NOT TESTED | Full localization and accessibility | Some archive strings, tooltips, labels and files remain English. No screen-reader, contrast certification, exhaustive keyboard or human German review. |
| NOT TESTED | Extended browsers and errors | No Safari, Firefox, real touch devices, network failure suite, full filter cross-product or hardware performance benchmark. |
| NOT TESTED | Native BI and remote services | Excel recalculation, M/DAX execution, hosted CI, scheduled upstream availability, publication and live data refresh remain unverified. |
| FAIL | Release readiness | No prospective holdout, incomplete localization, missing granular player evidence and outstanding release checks. Keep in review. |
| PASS | Limited credential scan | No matches in tracked text for common private key headers, GitHub token prefixes, AWS access IDs, long sk- tokens or bearer headers. This is a pattern check only. |
