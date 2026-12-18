from v13 import features, FEATURES
import pandas as pd, numpy as np
from sklearn.metrics import log_loss, f1_score
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

d = pd.read_csv("audit/matches.csv")
f = features(d)
p = pd.read_csv("audit/predictions.csv")
tr = f.season < "2024"
model = make_pipeline(StandardScaler(), LogisticRegression(C=0.1, max_iter=1000)).fit(
    f.loc[tr, FEATURES], f.result[tr]
)
pred = model.predict_proba(f.loc[~tr, FEATURES])
assert np.allclose(pred, p[["p_away", "p_draw", "p_home"]])
print(
    "v13",
    len(d),
    len(FEATURES),
    len(pred),
    log_loss(p.result, pred),
    f1_score(p.result, p.predicted, average="macro"),
)
b = d[(d.home == "FC Barcelona") | (d.away == "FC Barcelona")]
gf = np.where(b.home == "FC Barcelona", b.hg, b.ag)
ga = b.hg + b.ag - gf
print("Barca", len(gf), gf.sum(), sum(gf > ga), sum(gf > ga) * 3 + sum(gf == ga))
a = pd.read_excel("dist/barca_analysis.xlsx", "Clean_Data")
names = dict(
    zip(
        sorted(d.home.unique()),
        [
            "Deportivo Alavés",
            "UD Almería",
            "Athletic Club",
            "Atlético Madrid",
            "Cádiz CF",
            "RC Celta",
            "SD Eibar",
            "Elche CF",
            "Espanyol Barcelona",
            "FC Barcelona",
            "Getafe CF",
            "Girona FC",
            "Granada CF",
            "SD Huesca",
            "UD Las Palmas",
            "CD Leganés",
            "Levante UD",
            "RCD Mallorca",
            "CA Osasuna",
            "Rayo Vallecano",
            "Real Betis",
            "Real Madrid",
            "Real Sociedad",
            "Sevilla FC",
            "Valencia CF",
            "Real Valladolid",
            "Villarreal CF",
        ],
    )
)
d["season"] = d.season.str[:4].astype(int)
s = d.replace({"home": names, "away": names}).merge(
    a, on=["season", "home", "away"], validate="1:1"
)
print(
    "aligned fixtures",
    len(s),
    "score conflicts",
    sum((s.hg_x != s.hg_y) | (s.ag_x != s.ag_y)),
    "date conflicts",
    sum(pd.to_datetime(s.date) != pd.to_datetime(s.played)),
)
assert len(s) == 2280

assert (
    (s.hg_x == s.hg_y).all()
    and (s.ag_x == s.ag_y).all()
    and (pd.to_datetime(s.date) == pd.to_datetime(s.played)).all()
)
