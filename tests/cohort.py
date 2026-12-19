"""Validate the historical scouting cohort independently of browser filters."""
import json
from pathlib import Path
from collections import Counter

import numpy as np
from scipy.stats import rankdata

data = json.loads(Path("dist/season15.json").read_text(encoding="utf-8"))
assert (data["events"], data["shots"]) == (1295354, 9168)
players = data["players"]
assert len({(p["id"], p["team"]) for p in players}) == len(players) == 320
assert len({p["team"] for p in players}) == 20
assert all(p["minutes"] >= 900 and 2 <= p["games"] <= 38 for p in players)
assert Counter(p["role"] for p in players if p["team"] != "FC Barcelona") == {
    "FWD": 80, "MID": 104, "DEF": 124
}
for role in ["FWD", "MID", "DEF"]:
    group = [p for p in players if p["role"] == role]
    assert all(p["peers"] == len(group) for p in group)
    expected = (rankdata([p["rates"] for p in group], axis=0) - 0.5) * 100 / len(group)
    assert np.max(np.abs(expected - [p["pct"] for p in group])) <= 0.050001
assert {(p["id"], p["team"]) for p in players if p["id"] in (6402, 6609)} == {
    (6402, "Valencia CF"), (6609, "Villarreal CF")
}
print("PASS 20 teams, 320 player-club records, minutes, ranks and transfer identities")
