"""Download public research inputs into a private, validated cache."""

import concurrent.futures, json, subprocess, hashlib, os
from pathlib import Path

C = Path(os.getenv("BX_CACHE", "../raw"))
C.mkdir(exist_ok=True, parents=True)
base = "https://raw.githubusercontent.com/statsbomb/open-data/master/data/"
manifest = json.loads(Path("snapshots/statsbomb.sha256.json").read_text())


def verify(f):
    if hashlib.sha256(f.read_bytes()).hexdigest() != manifest[f.name]:
        raise ValueError("Upstream changed, quarantine before refresh: " + f.name)


def fetch(pair):
    name, url = pair
    f = C / (str(name) + ".json")
    if not f.exists():
        tmp = f.with_suffix(".part")
        subprocess.run(
            ["curl", "-fsSL", "--max-time", "75", "--retry", "2", url, "-o", str(tmp)],
            check=True,
        )
        if not json.loads(tmp.read_bytes()):
            raise ValueError(name)
        tmp.replace(f)
    verify(f)
    return json.loads(f.read_bytes())


def game(m):
    i = m["match_id"]
    for k in ["events", "lineups"]:
        fetch((k + str(i), base + k + "/" + str(i) + ".json"))


if __name__ == "__main__":
    games = sum(
        [fetch((n, base + "matches/11/" + str(n) + ".json")) for n in [27, 42, 90]], []
    )
    with concurrent.futures.ThreadPoolExecutor(7) as pool:
        list(pool.map(game, games))
    assert all(
        (C / (k + str(m["match_id"]) + ".json")).exists()
        for m in games
        for k in ["events", "lineups"]
    )
