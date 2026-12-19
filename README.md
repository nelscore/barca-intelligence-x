# Barça Intelligence X · Football research platform

Independent portfolio by Nelsan Meher. No affiliation with or endorsement by FC Barcelona. All fixtures are historical or explicitly hypothetical.

[Open dashboard](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/) · [API health](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/api/health) · [Try a matchup](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/api/predict?home=FC%20Barcelona&away=Real%20Madrid) · [Classic simulator and DE dashboard](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/review.html?lang=de)

[![Research CI](https://github.com/nelscore/barca-intelligence-x/actions/workflows/check.yml/badge.svg)](https://github.com/nelscore/barca-intelligence-x/actions/workflows/check.yml) [![Docker acceptance](https://github.com/nelscore/barca-intelligence-x/actions/workflows/docker.yml/badge.svg)](https://github.com/nelscore/barca-intelligence-x/actions/workflows/docker.yml) [![Power BI Desktop](https://github.com/nelscore/barca-intelligence-x/actions/workflows/desktop.yml/badge.svg)](https://github.com/nelscore/barca-intelligence-x/actions/workflows/desktop.yml)

**4,244 results · 9 forecast configurations · 380 full-season scouting fixtures · 68 tactical matches**

[Power BI Desktop project](PowerBI.zip) · [DAX acceptance query](DesktopChecks.dax) · [Recruitment](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/#recruit) · [Model lab](https://barca-intelligence-x-omm.refreshingdate256.chatgpt.site/#models)

![Match centre](screenshots/match-1440.png)

## Three decisions

1. **Should the staff review chance creation or finishing?** On 10 April 2021 Barça lost 2–1 away to Madrid while leading by about 0.17 xG. Inspect the shot locations before inferring a tactical problem from the score. A single game offers weak evidence.
2. **Should a more complex model replace Elo?** Keep Elo as a challenger. The validation winner slightly trailed it across 760 retrospective results. XGBoost led that window and fell behind on the next 64. See [model cards](reports/Backtest.md).
3. **Which players merit video review?** Compare an outfield player with opponents at the same position. Change the scouting priorities and illustrative fees. A constrained two-player shortlist is a starting point for film review. Start with the 308 external profiles that played at least 900 minutes in 2015/16. Switch to 2019–21 to see how a sample restricted to matches against Barcelona changes the player pool. The periods and eligibility thresholds differ.

![Recruitment](screenshots/recruit-1440.png)

## Power BI Desktop

Unpack PowerBI.zip at the repository root. Open powerbi/BarcaX.pbip and refresh the embedded inputs. Explore league performance, points by opponent and the model comparison. The comparison chart splits log loss by window. The table includes Brier score and macro F1. Filter to a window to avoid averaging across sample sizes. Run python pipelines/desktop.py to regenerate the report, model and acceptance query from the included research outputs.

## Run in minutes

Python 3.12, Node 22+ and a POSIX shell. From the repository root use the included outputs without training.

~~~sh
python -m venv .venv
. .venv/bin/activate
pip install -r serving.txt
python -m uvicorn api:app --host 127.0.0.1 --port 8000
~~~

Visit http://127.0.0.1:8000 or /docs. Alternatively run `python -m http.server 8000 --directory dist` for the browser alone. Docker packaging uses `docker build -t bx .` then `docker run --rm -p 127.0.0.1:8000:8000 bx`. Never serve the repository root.

| GET route | Scope |
|---|---|
| /api/health, /api/clubs | Snapshot status and exact club labels |
| /api/predict?home=FC%20Barcelona&away=Real%20Madrid | One of 380 hypothetical pairings on 27 September 2026, using results through 20 September |
| /api/replay/3421 | Retrospective probability and final score |
| /api/matches?team=FC%20Barcelona | Team rows from the 824 replay fixtures |
| /api/model-audit | Calibration, confusion counts, drift and statistics |

The hosted JavaScript Worker and Python API read the same precomputed model outputs. Neither accepts arbitrary features or trains on request. The hosted routes omit Swagger. The browser uses local JSON and accessible SVG with no client chart CDN.

## Rebuild and verify

~~~sh
pip install -r requirements.txt
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
python audit/reconcile.py
MLFLOW_TRACKING_URI=sqlite:///tracking.db python pipelines/lab.py
python pipelines/scenarios.py
python tests/platform_check.py
python tests/cohort.py
python -m playwright install chromium
python tests/screens.py
python edge/build.py /tmp/bx.mjs
node tests/edge.mjs /tmp/bx.mjs
~~~

For optional event rebuilds use a private cache. The raw provider files require network access. A checksum change requires source review. PostgreSQL writes to the barcax schema in a database you control. Omit DATABASE_URL for local SQLite.

~~~sh
export BX_CACHE=../raw
python pipelines/pull.py
python pipelines/fullseason.py
python pipelines/football.py
# With DATABASE_URL exported, repeat the command to check incremental behavior.
~~~

Use `python pipelines/ingest.py input.json 2026` to stage new OpenFootball results for review. Promotion requires a new version of the snapshot, date and count gates, alias checks, retraining and a new release. The scheduled workflow stages only. No automatic public refresh. Load only trusted joblib artifacts.

## Architecture

~~~mermaid
flowchart TD
 A["OpenFootball and workbook"] --> B["Fixture and date checks"]
 B --> C["Frozen league table"]
 C --> D["Date-blocked features"]
 D --> E["Validation and replay"]
 E --> F["MLflow and frozen model"]
 F --> G["Scenario and replay JSON"]
 H["StatsBomb cache"] --> I["Digest and fixture join"]
 C --> I
 I --> J["PostgreSQL or SQLite"]
 I --> K["Tactical and player marts"]
 K --> L["Dashboard and Worker"]
 G --> L
 G --> M["FastAPI"]
~~~

## Read the evidence

- [Audit, QA and deployment](reports/Validation.md) · [Sources, schema and definitions](docs/Data.md) · [SQL](sql/football.sql)
- [Portfolio material](docs/Portfolio.md) · [Screenshots](screenshots/) · [Excel management workbook](dist/management.xlsx) · [Earlier BI material](powerbi/)
- [Classic release](REVIEW.md) and [its technical audit](docs/technical.md) describe a separate frozen benchmark through May 2026. Earlier documents and PDFs retain their original dates and limitations.
- The separate offline delivery includes history.bundle. GitHub users can clone this repository directly. Run `git clone -b main history.bundle bx-history` to restore version control. The bundle is excluded from the tracked tree. The source checkout supports static delivery via dist alone. Build edge/router.js with edge/build.py for the deployed API variant.

Original code follows LICENSE. Data, photographs, club marks and fonts have separate terms in [Data.md](docs/Data.md).
