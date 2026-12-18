"""Run from repository root with python pipelines/build.py."""

import os

for k in ["OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"]:
    os.environ[k] = "1"
from pathlib import Path
from collections import defaultdict
import hashlib, json, sqlite3, logging
import numpy as np
import pandas as pd
from scipy.stats import poisson
from sklearn.linear_model import LogisticRegression, PoissonRegressor
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import confusion_matrix, classification_report, log_loss
from xgboost import XGBClassifier, DMatrix

D = Path("dist")
R = Path("reports")
club = "FC Barcelona"


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def load():
    d = pd.read_excel(D / "barca_analysis.xlsx", "Clean_Data")
    check(
        list(d) == "match_id season played home away hg ag source outcome".split(),
        "schema",
    )
    check(
        not d.isna().any().any() and d.match_id.is_unique and (d.home != d.away).all(),
        "keys",
    )
    check(
        (d[["hg", "ag"]] >= 0).all().all() and (d[["hg", "ag"]] % 1 == 0).all().all(),
        "scores",
    )
    check((1 - np.sign(d.hg - d.ag) == d.outcome).all(), "outcome")
    check((pd.to_datetime(d.played).dt.year - d.season).isin([0, 1]).all(), "date")
    check(
        list(sorted(d.season.unique())) == list(range(2015, 2026)), "snapshot seasons"
    )
    db = sqlite3.connect(":memory:")
    d.to_sql("fact_matches", db, index=False)
    db.executescript(Path("sql/warehouse.sql").read_text())
    sql = lambda q: pd.read_sql(q, db)
    check(
        (d.groupby("season").size() == 380).all()
        and (d.groupby("season").home.nunique() == 20).all(),
        "league",
    )
    check(
        not len(
            sql(
                "select team from fact_team_match group by team,season having count(*)<>38 or sum(venue)<>19"
            )
        ),
        "schedule",
    )
    check(
        not len(
            sql(
                "select team from fact_team_match group by team,played having count(*)>1"
            )
        ),
        "team-date",
    )
    a = sql("select * from barca order by match_id")
    b, m, s, _, _, c = json.loads(
        (D / "data.js").read_text().split("=", 1)[1].strip().rstrip(";")
    )
    for z in [pd.read_csv(D / "barca.csv"), pd.DataFrame(b)]:
        pd.testing.assert_frame_equal(
            a.drop(columns="margin"),
            z[a.drop(columns="margin").columns]
            .sort_values("match_id")
            .reset_index(drop=True),
            check_dtype=False,
        )
    for row in m:
        mat = np.array(c[row["model"] + " " + row["split"]])
        check(
            mat.sum() == 760
            and np.isclose(mat.trace() / 760, row["accuracy"])
            and np.isclose(
                (2 * mat.diagonal() / (mat.sum(0) + mat.sum(1))).mean(), row["macro_f1"]
            ),
            "legacy matrix",
        )
        check(
            np.array_equal(
                mat.sum(1),
                d[
                    d.season.isin(
                        [2022, 2023] if row["split"] == "validation" else [2024, 2025]
                    )
                ]
                .outcome.value_counts()
                .sort_index(),
            ),
            "legacy supports",
        )
    check(
        all(
            np.isclose(sum(x["probabilities"]), 1) and min(x["probabilities"]) >= 0
            for x in s
        ),
        "scenarios",
    )
    sql("select * from variance order by season,venue").to_csv(
        R / "venue.csv", index=False
    )
    sql("select * from leaders").to_csv(R / "points.csv", index=False)
    sql("select * from review").to_csv(R / "teams.csv", index=False)
    (R / "quality.json").write_text(
        json.dumps(
            dict(
                rows=len(d),
                missing=int(d.isna().sum().sum()),
                duplicate=0,
                clubs=d.home.nunique(),
                barca=len(a),
                latest=d.played.max(),
                sha256=hashlib.sha256(d.to_csv(index=False).encode()).hexdigest(),
                legacy_matrices=len(m),
                scenarios=len(s),
            ),
            indent=2,
        )
    )
    return d.sort_values(["played", "match_id"]).reset_index(drop=True)


class State:
    def __init__(self):
        self.rating = defaultdict(lambda: 1500.0)
        self.hist = defaultdict(list)

    def features(self, h, a):
        def team(t):
            z = self.hist[t][-10:]
            return list(
                (np.sum(z, axis=0) + np.array([4.05, 4.05, 4.05])) / (len(z) + 3)
            )

        return [(self.rating[h] - self.rating[a]) / 400, *team(h), *team(a)]

    def update(self, r):
        h, a = r.home, r.away
        shift = 20 * (
            1
            - r.outcome / 2
            - 1 / (1 + 10 ** ((self.rating[a] - self.rating[h] - 55) / 400))
        )
        self.rating[h] += shift
        self.rating[a] -= shift
        self.hist[h].append([r.hg, r.ag, [3, 1, 0][r.outcome]])
        self.hist[a].append([r.ag, r.hg, [0, 1, 3][r.outcome]])


def features(d):
    state = State()
    x = []
    for _, g in d.groupby("played", sort=False):
        x.extend(state.features(r.home, r.away) for r in g.itertuples())
        for r in g.itertuples():
            state.update(r)
    return np.array(x)


def scoreprob(mu, rho=0):
    a, b = mu.T
    p = poisson.pmf(np.arange(20), a[:, None])
    q = poisson.pmf(np.arange(20), b[:, None])
    correction = np.exp(-a - b) * a * b * rho
    h = (p * q.cumsum(1)).sum(1) - (p * q).sum(1) + correction
    draw = (p * q).sum(1) - 2 * correction
    return np.stack([h, draw, 1 - h - draw], axis=1)


def goals(x, d):
    return [
        make_pipeline(StandardScaler(), PoissonRegressor(alpha=0.1)).fit(x, d[k])
        for k in ["hg", "ag"]
    ]


def predict(models, x):
    return np.stack([m.predict(x) for m in models], axis=1).clip(0.15, 5)


def run(d, X, start, end):
    tr = d.season < start
    te = (d.season >= start) & (d.season < end)
    x, y, z = X[tr], d.outcome[tr], X[te]
    out = {
        "Home": np.tile([1.0, 0.0, 0.0], (len(z), 1)),
        "Prior": np.tile(np.bincount(y) / len(y), (len(z), 1)),
    }
    models = {}
    for name, m in [
        ("Elo", LogisticRegression()),
        ("Logit", LogisticRegression()),
        ("Balanced", LogisticRegression(class_weight="balanced")),
        (
            "Forest",
            RandomForestClassifier(
                n_estimators=180, min_samples_leaf=14, random_state=17
            ),
        ),
        (
            "XGBoost",
            XGBClassifier(
                n_estimators=80,
                max_depth=2,
                learning_rate=0.05,
                random_state=17,
                n_jobs=1,
            ),
        ),
    ]:
        cols = 1 if name == "Elo" else 7
        models[name] = m.fit(x[:, :cols], y)
        out[name] = m.predict_proba(z[:, :cols]).astype(float)
    mu = predict(goals(x, d[tr]), z)
    out["Poisson"] = scoreprob(mu)
    for rho in [-0.04, -0.10]:
        out["DC " + str(rho)] = scoreprob(mu, rho)
    return out, models


def temp(p, t):
    z = p ** (1 / t)
    return z / z.sum(1, keepdims=True)


def report(y, p, boost=1):
    check(np.allclose(p.sum(1), 1) and p.min() >= 0, "probabilities")
    pred = (p * [1, boost, 1]).argmax(1)
    r = classification_report(y, pred, output_dict=True, zero_division=0)
    r.update(
        matrix=confusion_matrix(y, pred).tolist(),
        loss=log_loss(y, p),
        brier=float(((np.eye(3)[y] - p) ** 2).sum() / len(y)),
        bins=[],
    )
    for i in range(10):
        mask = np.minimum((p[:, 1] * 10).astype(int), 9) == i
        if mask.any():
            r["bins"].append(
                [
                    int(mask.sum()),
                    float(p[mask, 1].mean()),
                    float((y[mask] == 1).mean()),
                ]
            )
    return r


def main():
    d = load()
    X = features(d)
    folds = [run(d, X, y, y + 1)[0] for y in [2022, 2023]]
    val = d.outcome[d.season.isin([2022, 2023])].to_numpy()
    choices = {}
    for k in folds[0]:
        p = np.vstack([f[k] for f in folds])
        loss, t = min((log_loss(val, temp(p, t)), t) for t in [0.85, 1.0, 1.15, 1.3])
        choices[k] = dict(
            t=t,
            validation=report(val, temp(p, t)),
            raw=log_loss(val, temp(p, 1)),
            folds=[
                log_loss(val[i * 380 : (i + 1) * 380], temp(f[k], t))
                for i, f in enumerate(folds)
            ],
        )
    best = min(choices, key=lambda k: choices[k]["validation"]["loss"])
    vp = temp(np.vstack([f[best] for f in folds]), choices[best]["t"])
    boost = max(
        [1, 1.15, 1.3, 1.45, 1.6, 1.75],
        key=lambda b: report(val, vp, b)["macro avg"]["f1-score"],
    )
    logging.warning("Locked %s, draw policy %s", best, boost)
    test, models = run(d, X, 2024, 2026)
    y = d.outcome[d.season >= 2024].to_numpy()
    predictions = []
    for k, m in choices.items():
        p = temp(test[k], m["t"])
        m["test"] = report(y, p)
        m["annual_loss"] = [log_loss(y[i : i + 380], p[i : i + 380]) for i in [0, 380]]
        predictions.append(
            pd.DataFrame(
                dict(
                    model=k,
                    id=d.match_id[d.season >= 2024],
                    actual=y,
                    H=p[:, 0],
                    D=p[:, 1],
                    A=p[:, 2],
                )
            )
        )
    pd.concat(predictions).to_csv(D / "backtest.csv", index=False)
    p = temp(test[best], choices[best]["t"])
    names = [
        "Elo gap",
        "Home GF",
        "Home GA",
        "Home PPG",
        "Away GF",
        "Away GA",
        "Away PPG",
    ]
    shap = (
        models["XGBoost"].get_booster().predict(DMatrix(X[-760:]), pred_contribs=True)
    )
    np.save(R / "xgb_contrib.npy", shap)
    ci = np.quantile(
        np.random.default_rng(17)
        .choice((p.argmax(1) == y).astype(float), (3000, len(y)))
        .mean(1),
        [0.025, 0.975],
    )
    result = dict(
        best=best,
        boost=boost,
        policy=report(y, p, boost),
        ci=ci.tolist(),
        models=choices,
        shap=dict(zip(names, np.abs(shap[:, 0, :-1]).mean(0).astype(float))),
        importance=dict(zip(names, models["Forest"].feature_importances_)),
    )
    (D / "evaluation.json").write_text(json.dumps(result, indent=2))
    # Freeze state and Poisson coefficients before each replay horizon.
    fit = goals(X[d.season < 2024], d[d.season < 2024])
    fixtures = d[d.season == 2025]
    teams = sorted(fixtures.home.unique())
    # Hypothetical post-season scenarios. Coefficients remain locked.
    check(best == "DC -0.1", "review forecast adapter before promoting changed model")
    final = State()
    for row in d.itertuples():
        final.update(row)
    scenarios = []
    for other in teams:
        if other == club:
            continue
        for home, away in [(club, other), (other, club)]:
            vector = np.array([final.features(home, away)])
            rates = predict(fit, vector)
            prob = temp(scoreprob(rates, -0.1), choices[best]["t"])[0]
            effects = [
                (model[0].transform(vector)[0] * model[1].coef_).tolist()
                for model in fit
            ]
            intercepts = [float(model[1].intercept_) for model in fit]
            check(
                np.allclose(
                    np.exp(np.array(effects).sum(1) + intercepts).clip(0.15, 5),
                    rates[0],
                ),
                "explanation",
            )
            scenarios.append(
                dict(
                    home=home,
                    away=away,
                    prob=prob.tolist(),
                    rates=rates[0].tolist(),
                    effects=effects,
                    intercepts=intercepts,
                )
            )
    (D / "scenarios.js").write_text("const scenariosX=" + json.dumps(scenarios) + ";")
    snapshots = {}
    for date in ["2025-08-14", "2025-12-31", "2026-02-28", "2026-04-30", "2026-05-24"]:
        st = State()
        for r in d[d.played <= date].itertuples():
            st.update(r)
        rows = []
        for r in fixtures.itertuples():
            rows.append(
                [
                    teams.index(r.home),
                    teams.index(r.away),
                    *([r.hg, r.ag] if r.played <= date else [None, None]),
                ]
            )
        future = [r for r in rows if r[2] is None]
        if future:
            rates = predict(
                fit, np.array([st.features(teams[i], teams[j]) for i, j, *_ in future])
            )
            for r, v in zip(future, rates):
                r.extend(v.round(6).tolist())
        snapshots[date] = rows
    (D / "research.js").write_text(
        "const study="
        + json.dumps(result)
        + ",teamsX="
        + json.dumps(teams)
        + ",snapshots="
        + json.dumps(snapshots)
        + ";"
    )


if __name__ == "__main__":
    main()
