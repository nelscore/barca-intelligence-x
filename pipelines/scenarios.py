"""All directed pairings at one common hypothetical date. No targets are added to training."""

from lab import features, FEATURES, temp, infer, joblib, pd, Path, json, np


def matrix():
    d = pd.read_csv("snapshots/league.csv")
    clubs = sorted(set(d.home[d.season == 2026]))
    day = "2026-09-27"
    fixtures = pd.DataFrame(
        [
            dict(home=h, away=a, season=2026, date=day, hg=None, ag=None)
            for h in clubs
            for a in clubs
            if a != h
        ]
    )
    # Exit feature generation on scenario date, before target or state updates.
    f = features(pd.concat([d, fixtures], ignore_index=True), future=day).tail(
        len(fixtures)
    )
    model = joblib.load("models/frozen.joblib")
    x = f[FEATURES].values
    p = temp(infer(model["key"], model["m"], x), model["T"])
    assert len(p) == 380 and np.allclose(p.sum(1), 1) and (p >= 0).all()
    return [
        dict(
            home=r.home,
            away=r.away,
            H=b[0],
            D=b[1],
            A=b[2],
            elo=r.elo_diff,
            rest=[r.home_rest, r.away_rest],
            form=[r.home_ppg5, r.away_ppg5],
        )
        for r, b in zip(f.itertuples(), p)
    ]


if __name__ == "__main__":
    Path("dist/pairs.json").write_text(json.dumps(matrix(), allow_nan=False))
pd.read_csv("dist/barca.csv").to_json("dist/club.json", orient="records")
