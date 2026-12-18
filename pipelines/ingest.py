"""Append completed games to isolated staging. Never alter the benchmark."""

import argparse, datetime, hashlib, json, sqlite3, logging
from pathlib import Path


def ingest(src, season, db):
    raw = Path(src).read_bytes()
    key = hashlib.sha256(raw).hexdigest()
    games = json.loads(raw)["matches"]
    if not isinstance(games, list) or not games:
        raise ValueError("empty feed")
    latest = None
    with sqlite3.connect(db) as c:
        c.executescript("""
  CREATE TABLE IF NOT EXISTS stage(season INTEGER,home TEXT,away TEXT,played TEXT,hg INTEGER,ag INTEGER,version TEXT, PRIMARY KEY(season,home,away));
  CREATE TABLE IF NOT EXISTS imports(version TEXT, season INTEGER,latest TEXT, PRIMARY KEY(version,season));
  """)
        count = 0
        seen = set()
        for g in games:
            if "ft" not in g.get("score", {}):
                continue
            x, y = g["score"]["ft"]
            h, a = g["team1"], g["team2"]
            date = datetime.date.fromisoformat(g["date"])
            if (
                not all(isinstance(t, str) and t.strip() for t in [h, a])
                or h == a
                or (h, a) in seen
                or date.year not in (season, season + 1)
                or not all(type(z) == int and z >= 0 for z in [x, y])
            ):
                raise ValueError("invalid fixture")
            seen.add((h, a))
            latest = max(latest or date, date)
            old = c.execute(
                "select played,hg,ag from stage where season=? and home=? and away=?",
                (season, h, a),
            ).fetchone()
            row = (str(date), x, y)
            if old and old != row:
                raise ValueError("correction requires manual review")
            if not old:
                c.execute(
                    "insert into stage values (?,?,?,?,?,?,?)",
                    (season, h, a, *row, key),
                )
                count += 1
        if not latest:
            raise ValueError("no completed matches")
        c.execute(
            "insert or ignore into imports values (?,?,?)", (key, season, str(latest))
        )
        logging.warning(
            "new=%d through=%s age_days=%d sha256=%s",
            count,
            latest,
            (datetime.date.today() - latest).days,
            key,
        )
        return count


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("file")
    p.add_argument("season", type=int)
    p.add_argument("--db", default="incoming.db")
    args = p.parse_args()
    ingest(args.file, args.season, args.db)
