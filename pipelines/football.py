"""Build match and player marts. Persist only authorized local event copies."""

import json, os, sqlite3, hashlib
import pandas as pd, numpy as np
from collections import Counter, defaultdict
from pathlib import Path
from pull import C, verify, manifest


def write(table, rows):
    if not rows:
        return
    if pg:
        with db.cursor().copy("COPY " + table + " FROM STDIN") as cp:
            for r in rows:
                cp.write_row(r)
    else:
        db.executemany(
            "insert into " + table + " values(" + ",".join("?" * len(rows[0])) + ")",
            rows,
        )


def init():
    schema = Path("sql/football.sql").read_text()
    if pg:
        db.execute("create schema if not exists barcax")
        db.execute("set search_path to barcax")
        db.execute(
            schema.replace("CREATE VIEW IF NOT EXISTS", "CREATE OR REPLACE VIEW")
        )
    else:
        db.executescript("PRAGMA foreign_keys=ON;" + schema)
    db.execute("insert into competitions values(11,'La Liga') on conflict do nothing")
    for y in sorted(set(league.season)):
        db.execute(
            f"insert into seasons values({y},'{y}/{y + 1}') on conflict do nothing"
        )
    old = dict(db.execute("select name,1 from teams").fetchall())
    write(
        "teams",
        [(t,) for t in sorted(set(league.home) | set(league.away)) if t not in old],
    )
    games = {
        r[0]: tuple(map(str, r[1:]))
        for r in db.execute(
            "select id,season,played,home,away,hg,ag from matches"
        ).fetchall()
    }
    add = []
    for r in league.itertuples():
        z = (r.season, r.date, r.home, r.away, r.hg, r.ag)
        if r.match_id in games:
            if games[r.match_id] != tuple(map(str, z)):
                raise ValueError("corrected result")
        else:
            add.append((r.match_id, 11, *z, None, None))
    write("matches", add)


def mins(s):
    a, b = s.split(":")
    return int(a) + int(b) / 60


def role(n):
    return (
        "GK"
        if n == 1
        else "DEF"
        if n <= 8
        else "FWD"
        if n in [17, 21, 22, 23, 24, 25]
        else "MID"
    )


def xp(q):
    p = np.array([1.0])
    for x in q:
        p = np.convolve(p, [1 - x, x])
    return p


def game(m, match=None, persist=True):
    sid = m["match_id"]
    date = m["match_date"]
    z = (
        match
        if match is not None
        else league[
            (league.date == date)
            & ((league.home == "FC Barcelona") | (league.away == "FC Barcelona"))
        ].iloc[0]
    )
    assert (m["home_score"], m["away_score"]) == (z.hg, z.ag)
    i = int(z.match_id)
    names = [z.home, z.away]
    paths = [C / (k + str(sid) + ".json") for k in ("events", "lineups")]
    digest = hashlib.sha256(b"".join(p.read_bytes() for p in paths)).hexdigest()
    if persist and sid in prior and prior[sid] != digest:
        raise ValueError("event correction")
    ev, lu = [json.loads(p.read_bytes()) for p in paths]
    sides = {m[k + "_team"][k + "_team_id"]: j for j, k in enumerate(["home", "away"])}
    assert all(e["period"] in (1, 2) for e in ev)
    ends = [
        max(mins(e["timestamp"][3:8]) for e in ev if e["period"] == k) for k in (1, 2)
    ]

    def clock(s, k):
        return mins(s) + (ends[0] - 45 if k == 2 else 0)

    def new():
        return dict(
            passes=0,
            ok=0,
            press=0,
            progress=0,
            poss=set(),
            links=Counter(),
            coords=defaultdict(list),
            zones=[0] * 9,
            shots=[],
        )

    teams = [new(), new()]
    app = {}
    players = {}
    records = []
    shots = []
    for t in lu:
        j = sides[t["team_id"]]
        for a in t["lineup"]:
            pid = a["player_id"]
            players[pid] = a["player_name"]
            if not a["positions"]:
                continue
            times = Counter()
            for v in a["positions"]:
                end = clock(v["to"], v["to_period"]) if v["to"] else sum(ends)
                times[role(v["position_id"])] += end - clock(
                    v["from"], v["from_period"]
                )
            if sum(times.values()) <= 0:
                continue
            app[pid] = dict(
                id=pid,
                name=players[pid],
                team=names[j],
                season=int(z.season),
                game=i,
                role=times.most_common()[0][0],
                minutes=sum(times.values()),
                xG=0,
                goals=0,
                created=0,
                progress=0,
                press=0,
                recover=0,
                passOK=0,
                passes=0,
            )
    for e in ev:
        j = sides[e["team"]["id"]]
        t = teams[j]
        kind = e["type"]["name"]
        pid = e.get("player", {}).get("id")
        u = app.get(pid)
        x, y = e.get("location", [None, None])[:2]
        p = e.get("pass", {})
        ex, ey = p.get("end_location", [None, None])[:2]
        rid = p.get("recipient", {}).get("id")
        ok = int("outcome" not in p) if kind == "Pass" else None
        records.append(
            (
                e["id"],
                i,
                e["index"],
                names[j],
                pid,
                kind,
                e["minute"],
                e["possession"],
                x,
                y,
                ex,
                ey,
                rid,
                ok,
            )
        )
        teams[sides[e["possession_team"]["id"]]]["poss"].add(e["possession"])
        if kind == "Shot":
            s = e["shot"]
            v = s["statsbomb_xg"]
            out = s["outcome"]["name"]
            shots.append((e["id"], v, out))
            t["shots"].append([x, y, round(v, 6), out, players[pid], e["minute"]])
            if u:
                u["xG"] += v
                u["goals"] += int(out == "Goal")
        if kind == "Pressure":
            t["press"] += 1
            if u:
                u["press"] += 1
        if (
            kind == "Ball Recovery"
            and not e.get("ball_recovery", {}).get("recovery_failure")
            and u
        ):
            u["recover"] += 1
        if kind == "Pass":
            prog = int(ok and ex - x >= 10 and ex >= 60)
            t["progress"] += prog
            t["passes"] += 1
            t["ok"] += ok
            t["zones"][min(2, int(y * 3 / 80)) * 3 + min(2, int(x / 40))] += 1
            if u:
                u["passes"] += 1
                u["passOK"] += ok
                u["created"] += int(p.get("shot_assist", False))
                u["progress"] += prog
            t["coords"][pid].append([x, y])
            if ok and rid:
                t["links"][pid, rid] += 1
    for j, t in enumerate(teams):
        t["poss"] = len(t["poss"])
        coords = {
            k: np.mean(v, axis=0).round(1).tolist() for k, v in t.pop("coords").items()
        }
        t["links"] = [
            [players[a], players[b], n, *coords[a], *coords[b]]
            for (a, b), n in t["links"].most_common(15)
            if b in coords
        ]
        t["xg"] = sum(s[2] for s in t["shots"])
    H, A = [xp(s[2] for s in t["shots"]) for t in teams]
    joint = np.outer(H, A)
    for j, t in enumerate(teams):
        t["xp"] = float(
            3 * np.tril(joint if j == 0 else joint.T, -1).sum() + np.trace(joint)
        )
    if persist and sid not in prior:
        db.execute(f"update matches set sb={sid},digest='{digest}' where id={i}")
        write("players", [(pid, n) for pid, n in players.items() if pid not in seen])
        seen.update(players)
        write(
            "appearances",
            [(i, pid, a["team"], a["role"], a["minutes"]) for pid, a in app.items()],
        )
        write("events", records)
        write("shots", shots)
    apps.extend(app.values())
    return dict(
        id=i,
        sb=sid,
        date=date,
        teams=names,
        score=[int(z.hg), int(z.ag)],
        sides=teams,
        events=len(ev),
        sha=digest,
    )


def players_mart(min_minutes=135):
    df = pd.DataFrame(apps)
    dob = pd.read_csv("snapshots/ages.csv").set_index("id").dob.to_dict()
    groups = []
    for (pid, team), g in df.groupby(["id", "team"]):
        g = g.sort_values("season")

        def per(h):
            return (h[metrics].sum() * 90 / h.minutes.sum()).round(3).tolist()

        a = dict(
            id=int(pid),
            team=team,
            name=g.name.iloc[-1],
            role=g.groupby("role").minutes.sum().idxmax(),
            games=len(g),
            minutes=round(g.minutes.sum()),
            rates=per(g),
            goals=int(g.goals.sum()),
            completion=round(g.passOK.sum() / max(1, g.passes.sum()), 3),
            trend=[],
        )
        for yr, h in g.groupby("season"):
            day = pd.Timestamp(int(yr) + 1, 6, 30)
            age = (
                int((day - pd.Timestamp(dob[pid])).days / 365.2425)
                if pid in dob
                else None
            )
            a["trend"].append([int(yr), age, round(h.minutes.sum()), *per(h)])
        h = g[g.minutes >= 45]
        a["sd"] = float((90 * h.progress / h.minutes).std()) if len(h) >= 3 else None
        if len(g) >= 4:
            v = g[["xG", "minutes"]].values
            sample = v[
                np.random.default_rng(pid).integers(0, len(v), (1000, len(v)))
            ].sum(1)
            a["interval"] = (
                np.quantile(90 * sample[:, 0] / sample[:, 1], [0.025, 0.975])
                .round(3)
                .tolist()
            )
        groups.append(a)
    for role_ in ["GK", "FWD", "MID", "DEF"]:
        pool = [
            a
            for a in groups
            if a["role"] == role_ and a["minutes"] >= min_minutes and a["games"] >= 2
        ]
        ranks = (
            (pd.DataFrame([a["rates"] for a in pool]).rank() - 0.5) * 100 / len(pool)
        ).round(1)
        for a, v in zip(pool, ranks.values):
            a["pct"] = v.tolist()
            a["peers"] = len(pool)
    return groups


if __name__ == "__main__":
    for source in manifest:
        verify(C / source)
    league = pd.read_csv("snapshots/league.csv")
    pg = os.getenv("DATABASE_URL")
    if pg:
        import psycopg

        db = psycopg.connect(pg)
    else:
        db = sqlite3.connect("football.db")
    metrics = ["xG", "created", "progress", "press", "recover"]
    apps = []
    with db:
        init()
        prior = dict(
            db.execute("select sb,digest from matches where sb is not null").fetchall()
        )
        seen = {p[0] for p in db.execute("select id from players").fetchall()}
        matches = sorted(
            [
                game(m)
                for n in [42, 90]
                for m in json.loads((C / f"{n}.json").read_bytes())
            ],
            key=lambda m: m["date"],
        )
        counts = {
            t: db.execute("select count(*) from " + t).fetchone()[0]
            for t in [
                "matches",
                "players",
                "events",
                "shots",
                "appearances",
                "threat",
                "form",
            ]
        }
        assert (
            counts["events"] == sum(m["events"] for m in matches)
            and len(matches) == 68
            and counts["matches"] == 4244
        )
        print(counts, "added", 68 - len(prior))
        players = players_mart()
        print(
            Counter(
                (p["role"], p["team"] == "FC Barcelona") for p in players if "pct" in p
            )
        )
        pack = dict(matches=matches, players=players, counts=counts, metrics=metrics)
        dest = Path("dist/scout.json")
        temp = dest.with_suffix(".pending")
        temp.write_text(
            json.dumps(pack, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        )
    temp.replace(dest)
