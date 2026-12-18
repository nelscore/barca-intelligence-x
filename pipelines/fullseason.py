"""Independent 2015/16 scouting cohort. Reuse the tactical parser without mixing denominators."""

import football as f
from pull import C, verify
import pandas as pd, json, hashlib
from pathlib import Path
from collections import Counter

names = {
    215: "Athletic Club",
    212: "Atlético Madrid",
    219: "Deportivo La Coruña",
    214: "Espanyol Barcelona",
    217: "FC Barcelona",
    216: "Getafe CF",
    1049: "Granada CF",
    221: "Levante UD",
    223: "Málaga CF",
    209: "RC Celta",
    360: "Rayo Vallecano",
    218: "Real Betis",
    220: "Real Madrid",
    210: "Real Sociedad",
    322: "SD Eibar",
    213: "Sevilla FC",
    1041: "Sporting Gijón",
    208: "UD Las Palmas",
    207: "Valencia CF",
    222: "Villarreal CF",
}


def main():
    matches = json.loads((C / "27.json").read_bytes())
    assert len(matches) == 380 and len({m["match_id"] for m in matches}) == 380
    league = (
        pd.read_csv("snapshots/league.csv")
        .query("season==2015")
        .set_index(["home", "away"], drop=False)
    )
    assert league.index.is_unique
    f.metrics = ["xG", "created", "progress", "press", "recover"]
    f.apps = []
    keys = set()
    total = shots = 0
    for m in matches:
        k = tuple(names[m[t + "_team"][t + "_team_id"]] for t in ["home", "away"])
        assert k not in keys
        keys.add(k)
        z = league.loc[k, :]
        assert z.date == m["match_date"]
        g = f.game(m, z, False)
        total += g["events"]
        shots += sum(len(a["shots"]) for a in g["sides"])
    assert len(keys) == 380
    players = [p for p in f.players_mart(900) if "pct" in p and p["role"] != "GK"]
    print(
        total,
        shots,
        len(players),
        Counter((a["role"], a["team"] == "FC Barcelona") for a in players),
    )
    print(
        [
            (p["id"], p["name"])
            for p in players
            if any(
                x in p["name"]
                for x in ["Alcácer", "Gomes", "Denis Su", "Umtiti", "Arda", "Gaitán"]
            )
        ]
    )
    Path("dist/season15.json").write_text(
        json.dumps(
            dict(events=total, shots=shots, players=players),
            ensure_ascii=False,
            allow_nan=False,
            separators=(",", ":"),
        )
    )


if __name__ == "__main__":
    for p in f.manifest:
        verify(C / p)
    main()
