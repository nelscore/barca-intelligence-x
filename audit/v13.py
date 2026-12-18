"""Date-blocked feature kernel recovered from v1.3 with a scenario stop date."""

from collections import defaultdict
import numpy as np
import pandas as pd

FEATURES = [
    "elo_diff",
    "home_ppg5",
    "away_ppg5",
    "home_gf5",
    "away_gf5",
    "home_ga5",
    "away_ga5",
    "home_ppg10",
    "away_ppg10",
    "home_gd10",
    "away_gd10",
    "home_rest",
    "away_rest",
    "home_games",
    "away_games",
    "home_win5",
    "away_win5",
    "home_clean5",
    "away_clean5",
    "home_season_ppg",
    "away_season_ppg",
    "home_season_gd",
    "away_season_gd",
    "home_venue_ppg",
    "away_venue_ppg",
]


def features(df, future=None):
    hist = defaultdict(list)
    elo = defaultdict(lambda: 1500.0)
    records = []

    def metrics(t, date, season, venue):
        h = hist[t]
        r = h[-5:]
        q = h[-10:]
        s = [x for x in h if x[4] == season]
        v = [x for x in s if x[5] == venue]
        mean = lambda seq, fn, default: (
            float(np.mean([fn(x) for x in seq])) if seq else default
        )
        return [
            mean(r, lambda x: x[2], 1.4),
            mean(r, lambda x: x[0], 1.35),
            mean(r, lambda x: x[1], 1.35),
            mean(q, lambda x: x[2], 1.4),
            mean(q, lambda x: x[0] - x[1], 0),
            min(30, (date - h[-1][3]).days) if h else 7,
            len(s),
            mean(r, lambda x: x[2] == 3, 0.33),
            mean(r, lambda x: x[1] == 0, 0.25),
            mean(s, lambda x: x[2], 1.4),
            mean(s, lambda x: x[0] - x[1], 0),
            mean(v, lambda x: x[2], 1.4),
        ]

    for date_str, day in df.groupby("date", sort=True):
        date = pd.Timestamp(date_str)
        for row in day.itertuples():
            a = metrics(row.home, date, row.season, "H")
            b = metrics(row.away, date, row.season, "A")
            diff = elo[row.home] - elo[row.away]
            y = (
                None
                if date_str == future
                else "H"
                if row.hg > row.ag
                else "A"
                if row.hg < row.ag
                else "D"
            )
            vals = [diff] + [v for pair in zip(a, b) for v in pair]
            records.append(
                dict(
                    date=date_str,
                    season=row.season,
                    home=row.home,
                    away=row.away,
                    hg=row.hg,
                    ag=row.ag,
                    result=y,
                    home_elo=elo[row.home],
                    away_elo=elo[row.away],
                    **dict(zip(FEATURES, vals)),
                )
            )
        if date_str == future:
            break
        # update only after all same-day fixtures have been featurized
        for row in day.itertuples():
            p = 3 if row.hg > row.ag else 1 if row.hg == row.ag else 0
            q = 3 if row.ag > row.hg else 1 if row.hg == row.ag else 0
            expected = 1 / (1 + 10 ** (-(elo[row.home] - elo[row.away] + 55) / 400))
            actual = 1 if p == 3 else 0.5 if p == 1 else 0
            delta = 20 * (actual - expected)
            elo[row.home] += delta
            elo[row.away] -= delta
            hist[row.home].append((row.hg, row.ag, p, date, row.season, "H"))
            hist[row.away].append((row.ag, row.hg, q, date, row.season, "A"))
    return pd.DataFrame(records)
