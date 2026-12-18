"""Date-blocked pre-match comparison. No network required."""

import json, sys, joblib, os, hashlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pandas as pd, numpy as np
from audit.v13 import features, FEATURES
from pipelines.build import load, report, temp, goals, predict, scoreprob
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import log_loss, f1_score
from xgboost import XGBClassifier, DMatrix
from scipy.stats import ttest_rel, linregress
from scipy.special import softmax

D = Path("dist")
aliases = {
    "Club Atlético de Madrid": "Atlético Madrid",
    "RC Celta de Vigo": "RC Celta",
    "RC Deportivo La Coruña": "Deportivo La Coruña",
    "RCD Espanyol de Barcelona": "Espanyol Barcelona",
    "Rayo Vallecano de Madrid": "Rayo Vallecano",
    "Real Betis Balompié": "Real Betis",
    "Real Madrid CF": "Real Madrid",
    "Real Sociedad de Fútbol": "Real Sociedad",
    "Real Racing Club de Santander": "Racing Santander",
}


def data():
    d = load().rename(columns={"played": "date"})
    extra = []
    for m in json.loads(Path("snapshots/2026-09-20.json").read_text())["matches"]:
        if "ft" not in m.get("score", {}):
            continue
        h, a = m["team1"], m["team2"]
        g, b = m["score"]["ft"]
        extra.append(
            [
                4181 + len(extra),
                2026,
                m["date"],
                aliases.get(h, h),
                aliases.get(a, a),
                g,
                b,
                "OpenFootball",
                int(1 - np.sign(g - b)),
            ]
        )
    assert len(extra) == 64
    d = (
        pd.concat([d, pd.DataFrame(extra, columns=d.columns)], ignore_index=True)
        .sort_values(["date", "match_id"])
        .reset_index(drop=True)
    )
    assert not d.duplicated(["season", "home", "away"]).any()
    assert d.date.max() == "2026-09-20" and (d.home != d.away).all()
    return d


def fit(key, x, y, g):
    if key == "Prior":
        return np.bincount(y) / len(y)
    if key in ("Poisson", "DC"):
        return goals(x, g)
    if key == "Forest":
        m = RandomForestClassifier(
            n_estimators=180, min_samples_leaf=16, random_state=42, n_jobs=2
        )
    elif key.startswith("XGB"):
        m = XGBClassifier(
            n_estimators=90,
            max_depth=int(key[-1]),
            learning_rate=0.04,
            reg_lambda=6,
            n_jobs=2,
            random_state=42,
        )
    else:
        m = make_pipeline(
            StandardScaler(),
            LogisticRegression(C=0.1 if key != "Logit1" else 1, max_iter=1000),
        )
        if key == "Elo":
            x = x[:, :1]
    return m.fit(x, y)


def infer(key, m, x):
    if key == "Prior":
        return np.tile(m, (len(x), 1))
    if key in ("Poisson", "DC"):
        return scoreprob(predict(m, x), -0.1 if key == "DC" else 0)
    return m.predict_proba(x[:, :1] if key == "Elo" else x).astype(float)


def summary(y, p, weight=1):
    r = report(y, p, weight)
    r["macro"] = r["macro avg"]["f1-score"]
    r["calibration"] = []
    for i in range(3):
        bins = []
        for b in range(10):
            mask = np.minimum((p[:, i] * 10).astype(int), 9) == b
            if mask.any():
                bins.append([int(mask.sum()), p[mask, i].mean(), (y[mask] == i).mean()])
        r["calibration"].append(bins)
    return r


def block_ci(df):
    groups = df.groupby("date").v.agg(["sum", "size"]).values
    ix = np.random.default_rng(14).integers(len(groups), size=(2000, len(groups)))
    x = groups[ix].sum(axis=1)
    return np.quantile(x[:, 0] / x[:, 1], [0.025, 0.975]).tolist()


def main():
    d = data()
    f = features(d)
    x = f[FEATURES].values
    y = d.outcome.values
    assert np.array_equal(f.result, np.array(list("HDA"))[y])
    d.to_csv("snapshots/league.csv", index=False)
    f.to_csv("reports/features25.csv", index=False)
    keys = [
        "Prior",
        "Elo",
        "Logit",
        "Logit1",
        "Forest",
        "XGB2",
        "XGB3",
        "Poisson",
        "DC",
    ]
    val = []
    raw = {k: [] for k in keys}
    for yr in (2022, 2023):
        tr = d.season < yr
        te = d.season == yr
        val.extend(y[te])
        for k in keys:
            raw[k].append(infer(k, fit(k, x[tr], y[tr], d[tr]), x[te]))
    val = np.array(val)
    scores = {}
    models = {}
    probs = {}
    tr = d.season < 2024
    test = ~tr
    for k in keys:
        q = np.vstack(raw[k])
        loss, t = min(
            (log_loss(val, temp(q, t)), t)
            for t in ([1] if k == "Prior" else [0.85, 1, 1.15, 1.3])
        )
        raw[k] = temp(q, t)
        scores[k] = dict(
            loss=loss,
            T=t,
            folds=[
                log_loss(a, b) for a, b in zip(np.split(val, 2), np.split(raw[k], 2))
            ],
        )
    best = min(keys, key=lambda k: scores[k]["loss"])
    w = max(
        [1, 1.15, 1.30, 1.45, 1.60, 1.75],
        key=lambda a: f1_score(val, (raw[best] * [1, a, 1]).argmax(1), average="macro"),
    )
    for k in keys:
        models[k] = fit(k, x[tr], y[tr], d[tr])
        probs[k] = temp(infer(k, models[k], x[test]), scores[k]["T"])
        scores[k]["test"] = summary(y[test][:760], probs[k][:760])
        scores[k]["later"] = summary(y[test][760:], probs[k][760:])
    p = probs[best]
    r = d[test].reset_index(drop=True)
    r[["H", "D", "A"]] = p
    r["policy"] = np.array(list("HDA"))[(p * [1, w, 1]).argmax(1)]
    sh = models["XGB2"].get_booster().predict(DMatrix(x[test]), pred_contribs=True)
    assert np.allclose(
        softmax(sh.sum(2), axis=1), infer("XGB2", models["XGB2"], x[test]), atol=1e-5
    )
    r.to_csv(D / "probabilities.csv", index=False)
    np.save("reports/treeshap.npy", sh)
    delta = np.log(
        probs["Elo"][np.arange(len(r)), r.outcome] / p[np.arange(len(r)), r.outcome]
    )
    drift = (x[test][760:].mean(0) - x[tr].mean(0)) / np.maximum(x[tr].std(0), 1e-8)
    club = pd.read_csv("dist/barca.csv")
    s = club.groupby(["season", "venue"]).points.mean().unstack()
    u = s[1] - s[0]
    paired = ttest_rel(s[1], s[0])
    linear = linregress(club.opp_elo, club.points)
    stats = dict(
        venueGap=u.mean(),
        p=paired.pvalue,
        ci=list(paired.confidence_interval()),
        n=len(s),
        teamR=linear.rvalue,
        slope100=100 * linear.slope,
    )
    o = dict(
        best=best,
        boost=w,
        scores=scores,
        policy=summary(y[test][:760], p[:760], w),
        laterPolicy=summary(y[test][760:], p[760:], w),
        drift=dict(zip(FEATURES, drift)),
        shap=dict(
            zip(FEATURES, sh[:760, :, :-1].__abs__().mean(axis=(0, 1)).astype(float))
        ),
        stats=stats,
        delta=delta[:760].mean(),
        ci=block_ci(r.assign(v=delta).iloc[:760]),
        rows=r.to_dict("records"),
    )
    (D / "lab.json").write_text(json.dumps(o, allow_nan=False, default=float))
    Path("models").mkdir(exist_ok=True)
    joblib.dump(
        dict(key=best, m=models[best], T=scores[best]["T"], names=FEATURES),
        "models/frozen.joblib",
    )
    print("winner", best, "boost", w, stats)
    for k, v in scores.items():
        print(
            k,
            *(round(t, 5) for t in [v["loss"], v["test"]["loss"], v["later"]["loss"]]),
        )
    if os.getenv("MLFLOW_TRACKING_URI"):
        import mlflow

        mlflow.set_experiment("Barca-X")
        with mlflow.start_run(run_name="Frozen through 2023-24") as run:
            mlflow.log_params(
                dict(
                    winner=best,
                    temperature=scores[best]["T"],
                    draw_weight=w,
                    features=25,
                    sha256=hashlib.sha256(
                        Path("snapshots/league.csv").read_bytes()
                    ).hexdigest(),
                )
            )
            for k, v in scores.items():
                mlflow.log_metrics(
                    {
                        k + "_val": v["loss"],
                        k + "_test": v["test"]["loss"],
                        k + "_later": v["later"]["loss"],
                    }
                )
            mlflow.log_artifact("dist/lab.json")
            mlflow.log_artifact("models/frozen.joblib", "model")
            name = "BarcaX-result"
            client = mlflow.MlflowClient()
            if not any(z.name == name for z in client.search_registered_models()):
                client.create_registered_model(name)
            version = client.create_model_version(
                name, run.info.artifact_uri + "/model", run.info.run_id
            )
            print("MLflow", version.version, run.info.run_id)


if __name__ == "__main__":
    main()
