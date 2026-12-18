import sys, json

sys.path.insert(0, ".")
from pipelines.build import *

d = load()
a = features(d)
e = d.copy()
e.loc[e.played >= d.played.iloc[3600], ["hg", "ag", "outcome"]] = [9, 0, 0]
assert np.array_equal(features(e)[:3601], a[:3601])
results = json.loads((D / "evaluation.json").read_text())
p = pd.read_csv(D / "backtest.csv")
for model, g in p.groupby("model"):
    assert g.id.tolist() == list(d.match_id.iloc[-760:])
    y = d.outcome.iloc[-760:].to_numpy()
    assert np.array_equal(y, g.actual)
    v = g[["H", "D", "A"]].to_numpy()
    q = results["models"][model]["test"]
    assert np.isclose(
        q["loss"], -np.log(np.maximum(v[np.arange(760), y], np.finfo(float).eps)).mean()
    )
    assert np.isclose(q["brier"], np.mean(np.sum((v - np.eye(3)[y]) ** 2, axis=1)))
    for b, r in [(1, q)] + (
        [(results["boost"], results["policy"])] if model == results["best"] else []
    ):
        calc = report(y, v, b)
        for k in ["accuracy", "loss", "brier", "matrix", "bins"]:
            assert np.allclose(calc[k], r[k])
        for k in ["0", "1", "2", "macro avg", "weighted avg"]:
            assert np.allclose(list(calc[k].values()), list(r[k].values()))
assert len(p) == 7600
print(
    "PASS SQL, CSV, JS, keys, schedule, legacy matrices, date isolation and 7600 predictions"
)
from pipelines.ingest import ingest
from tempfile import TemporaryDirectory
from openpyxl import load_workbook

with TemporaryDirectory() as td:
    src = Path(td) / "rows.json"
    db = Path(td) / "stage.db"
    rows = [
        dict(team1=r.home, team2=r.away, date=r.played, score=dict(ft=[r.hg, r.ag]))
        for r in d.head(30).itertuples()
    ]
    src.write_text(json.dumps(dict(matches=rows)))
    assert ingest(src, 2015, db) == 30 and ingest(src, 2015, db) == 0
    rows[0]["score"]["ft"][0] += 1
    src.write_text(json.dumps(dict(matches=rows)))
    try:
        ingest(src, 2015, db)
    except ValueError:
        pass
    else:
        raise AssertionError("correction accepted")
w = load_workbook("dist/management.xlsx", data_only=True)
assert w["Management"]["H14"].value == 94 and w["Budget"]["B14"].value == 0
assert len(w["Management"]._charts) == 1
print("PASS staging repeat and correction guard, workbook cache and chart")
