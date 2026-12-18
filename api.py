"""Serve frozen historical probabilities and controlled matchup scenarios."""

import json, logging
from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from fastapi.staticfiles import StaticFiles

root = Path(__file__).parent / "dist"
app = FastAPI(
    title="Barça Intelligence X",
    version="3.0",
    description="Historical research only. No club affiliation.",
)


def read(key):
    return json.loads((root / (key + ".json")).read_text())


lab = read("lab")
pairs = {(v["home"], v["away"]): v for v in read("pairs")}
fixtures = {v["match_id"]: v for v in lab["rows"]}
assert len(pairs) == 380 and len(fixtures) == 824
logging.info("Loaded %d scenarios and %d replays", len(pairs), len(fixtures))


@app.get("/api/health")
def health():
    return dict(
        status="ok",
        through="2026-09-20",
        model=lab["best"],
        replays=len(fixtures),
        pairs=len(pairs),
    )


@app.get("/api/predict")
def predict(home: str = Query(max_length=64), away: str = Query(max_length=64)):
    if (home, away) not in pairs:
        raise HTTPException(404, "Choose two distinct teams from /api/clubs")
    return dict(
        kind="hypothetical",
        as_of="2026-09-20",
        scenario_date="2026-09-27",
        **pairs[home, away],
    )


@app.get("/api/clubs")
def clubs():
    return sorted({k[0] for k in pairs})


@app.get("/api/replay/{match_id}")
def replay(match_id: int):
    if match_id not in fixtures:
        raise HTTPException(404, "Unknown historical fixture")
    return fixtures[match_id]


@app.get("/api/model-audit")
def audit():
    return {k: v for k, v in lab.items() if k != "rows"}


@app.get("/api/matches")
def matches(team: str = "FC Barcelona"):
    return [x for x in lab["rows"] if team in [x["home"], x["away"]]]


app.mount("/", StaticFiles(directory=root, html=True))
