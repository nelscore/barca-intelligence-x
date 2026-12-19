# Release evidence · 19 December 2026

[Public application](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/) · Hosted source e1f588c1fb7849b85bea09b696bdc7d03922474c. Deployment service reported success. All nine live routes opened in Chrome. After the scouting release, the deployed recruitment page showed 308 external profiles and €34.05m in disclosed commitments. Viewport tests ran locally.

## Source reconciliation

The file inventory in audit/inventory.csv covers 27 previously live assets, 82 files in the review package and 66 files in v1.3. The original live hosting manifest is recoverable from Git. No notebook files were present. Hash inventory is separate from behavioral validation.

| Lineage | Finding and disposition |
|---|---|
| Original static site | No recoverable training code for the claimed 39 inputs. The stored forest confusion counts reproduce 401/760 correct versus 355/760 for the baseline. They cannot establish absence of leakage or recover per-match probabilities. Retained as historical material. |
| v1.3 | Recovered 25 features and reproduced all 380 logistic probability triples. Log loss 0.989416 and macro F1 0.429562. All 2,280 fixtures matched the workbook after alias normalization. The 228 Barça fixtures total 490 goals, 152 victories and 495 points. Removed duplicated training and packaging logic from the reused feature kernel. |
| Decision review | All 4,180 games and 418 Barça rows retained. Separate classic model outputs, simulation, German and English routes and workbooks preserved. Classic 1.45 draw weight belongs only to that benchmark. |
| Current platform | Extends the results and event windows independently. Uses the v1.3 date barrier, established goal estimators and a separate replay. The 64 later outcomes did not choose the model. |

## Checks executed

- [Historical alignment](reconciliation.txt), [classic data and simulator](classic.txt) and [classic UI](legacy-ui.txt). Legacy checks included 7,600 forecasts, 12 confusion matrices, SQL / CSV / JavaScript reconciliation, staging repeat and correction guards, workbook caches, bilingual switching and file downloads.
- [PostgreSQL](postgres.txt) first loaded 68 matches with event coverage and then added zero on replay. SQLite was also exercised. Source files verified against 138 SHA-256 checksums. All 68 scores linked to the league snapshot.
- [Platform tests](platform.txt) cover all matchup responses, invalid inputs, lookup and calendar barriers, metrics, TreeSHAP, 1,591 shot inputs and an independent expected-points calculation using polynomial roots. Local Uvicorn returned HTTP 200 on /api/health.
- [Browser log](screens.txt) covers nine new routes at widths 1440, 820 and 390, shot focus, pitch modes, opponent selector, distinct matchup clubs, infeasible budget, empty search and model switching. Classic tests covered 14 routes in two languages at three widths. Browser tests detect overflow and runtime errors but cannot establish accessibility conformance.
- [MLflow](mlflow.txt) registered BarcaX-result version 1 in a local store. The repository includes the model artifact and run evidence, excluding local databases. A second fit matched the dashboard values within 1.2 × 10⁻¹⁶. Nine floating-point summaries differed in their last digits during parallel forest inference. The public snapshot is preserved verbatim.
- [Worker tests](edge.txt) compare every asset with the deployment input byte for byte and test API success and error routes. All four workflows passed actionlint.

## Remote checks

- [Docker acceptance](https://github.com/nelscore/barca-intelligence-x/actions/runs/50350484864) passed after a bounded retry fixed a startup connection reset. Checks included health, the club list, a hypothetical forecast and the dashboard.
- [Research CI](https://github.com/nelscore/barca-intelligence-x/actions/runs/50351614239) passed. The optional PostgreSQL event rebuild runs only on manual dispatch and was skipped in this push.
- [First Windows run](https://github.com/nelscore/barca-intelligence-x/actions/runs/50349250850) passed all 24 DAX checks but detected a visible warning on the comparison chart. After grouping one log-loss measure by window, the [second Power BI Desktop run](https://github.com/nelscore/barca-intelligence-x/actions/runs/50351325107) passed all 24 checks and the three-page render checks.
- [Full-season scouting](cohort.txt) covers 380 additional 2015/16 matches, 1,295,354 events and 9,168 shots. The source manifest now pins 899 inputs. Checks covered all 20 clubs, 320 eligible player–club records, 308 external profiles, minimum minutes and percentile ranks. This cohort is separate from the 68 tactical fixtures.

## Open limits

Historical results cannot establish prospective performance. The 2016 transfer comparison uses two disclosed transactions. Other fee inputs are hypothetical. No live roster, automatic promotion, full market valuation data, uptime guarantee or native Excel execution is claimed.

