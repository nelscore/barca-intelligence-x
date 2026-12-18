"""Independent replay checks against the published snapshots."""

import sys, json
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi.testclient import TestClient
from api import app
from audit.v13 import features, FEATURES
import pandas as pd, numpy as np
from sklearn.metrics import f1_score

c = TestClient(app)
assert c.get("/api/health").json()["replays"] == 824
assert c.get("/api/replay/3421").json()["date"] == "2024-08-15"
assert c.get("/api/replay/4342").status_code == 404
assert c.get("/api/predict?home=x&away=x").status_code == 404
assert c.get("/api/predict").status_code == 422
assert len(c.get("/api/clubs").json()) == 20
assert len(c.get("/api/matches").json()) >= 76
for pair in json.loads(Path("dist/pairs.json").read_text()):
    r = c.get("/api/predict", params={k: pair[k] for k in ("home", "away")}).json()
    assert (
        r["kind"] == "hypothetical"
        and all(0 <= r[k] <= 1 for k in "HDA")
        and abs(sum(r[k] for k in "HDA") - 1) < 1e-10
    )
print("PASS FastAPI 380 scenarios, replay, cuts and invalid requests")
d = pd.read_csv("snapshots/league.csv")
assert not d.duplicated(["season", "home", "away"]).any() and len(d) == 4244
assert not d.isnull().any().any() and (1 - np.sign(d.hg - d.ag) == d.outcome).all()
f = features(d)[FEATURES]
assert len(FEATURES) == 25 and np.allclose(
    f, pd.read_csv("reports/features25.csv")[FEATURES]
)
mask = d.date >= "2024-08-17"
d2 = d.copy()
d2.loc[mask, ["hg", "ag"]] = [9, 0]
same = d.date <= "2024-08-17"
assert (d.date == "2024-08-17").any()
assert np.allclose(f[same], features(d2)[FEATURES][same])
print("PASS 4,244 results and 25 features, same-day and future score perturbation")
lab = c.get("/api/model-audit").json()
assert lab["best"] == min(lab["scores"], key=lambda k: lab["scores"][k]["loss"])
r = pd.read_csv("dist/probabilities.csv")
assert len(r) == 824 and r.match_id.tolist() == d.match_id[d.season >= 2024].tolist()
for split, frame in [("test", r[:760]), ("later", r[760:])]:
    y = frame.outcome.values
    p = frame[list("HDA")].values
    assert np.allclose(p.sum(1), 1) and (p > 0).all()
    ref = lab["scores"][lab["best"]][split]
    assert np.isclose(-np.log(p[np.arange(len(y)), y]).mean(), ref["loss"])
    assert np.isclose(np.mean(np.sum((p - np.eye(3)[y]) ** 2, axis=1)), ref["brier"])
    assert np.isclose(f1_score(y, p.argmax(1), average="macro"), ref["macro"])
    assert (
        np.array(list("HDA"))[(p * [1, lab["boost"], 1]).argmax(1)] == frame.policy
    ).all()
    for m in lab["scores"].values():
        assert sum(map(sum, m[split]["matrix"])) == len(y)
        for bins in m[split]["calibration"]:
            assert sum(a[0] for a in bins) == len(y)
sh = np.load("reports/treeshap.npy")
assert sh.shape == (824, 3, 26) and np.isfinite(sh).all()
assert np.allclose(
    abs(sh[:760, :, :25]).mean(axis=(0, 1)), [lab["shap"][k] for k in FEATURES]
)
print(
    "PASS probability metrics, decision policy, calibration counts, TreeSHAP summaries"
)
s = json.loads(Path("dist/scout.json").read_text())
assert len(set(m["sb"] for m in s["matches"])) == 68
assert sum(m["events"] for m in s["matches"]) == 268088
assert sum(len(t["shots"]) for m in s["matches"] for t in m["sides"]) == 1591
for m in s["matches"]:
    z = d.loc[d.match_id == m["id"]].iloc[0]
    assert [z.hg, z.ag] == m["score"] and [z.home, z.away] == m["teams"]
    probs = []
    for t in m["sides"]:
        xs = np.array([v[2] for v in t["shots"]])
        assert np.isclose(xs.sum(), t["xg"]) and t["ok"] <= t["passes"]
        probs.append(
            np.polynomial.polynomial.polyfromroots(-(1 - xs) / xs) * xs.prod()
            if len(xs)
            else np.ones(1)
        )
    for i, t in enumerate(m["sides"]):
        expected = sum(
            a * b * (3 if j > k else int(j == k))
            for j, a in enumerate(probs[i])
            for k, b in enumerate(probs[1 - i])
        )
        assert np.isclose(t["xp"], expected)
assert (
    sum(
        "pct" in a and a["role"] != "GK" and a["team"] != "FC Barcelona"
        for a in s["players"]
    )
    == 200
)
print("PASS all event scores, shot xG and expected points, external outfield pool")
