CREATE TABLE IF NOT EXISTS competitions(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS seasons(year INTEGER PRIMARY KEY, label TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS teams(name TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS players(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS matches(id INTEGER PRIMARY KEY, competition INTEGER REFERENCES competitions, season INTEGER REFERENCES seasons, played DATE NOT NULL, home TEXT REFERENCES teams, away TEXT REFERENCES teams, hg INTEGER CHECK(hg>=0), ag INTEGER CHECK(ag>=0), sb INTEGER UNIQUE, digest TEXT, UNIQUE(season,home,away), CHECK(home<>away));
CREATE TABLE IF NOT EXISTS appearances(game INTEGER REFERENCES matches, player INTEGER REFERENCES players, team TEXT REFERENCES teams, role TEXT, mins REAL CHECK(mins>0), PRIMARY KEY(game,player));
CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY, game INTEGER REFERENCES matches, seq INTEGER, team TEXT REFERENCES teams, player INTEGER REFERENCES players, kind TEXT, minute INTEGER, possession INTEGER, x REAL, y REAL, end_x REAL,end_y REAL,recipient INTEGER REFERENCES players, complete INTEGER, UNIQUE(game,seq));
CREATE TABLE IF NOT EXISTS shots(id TEXT PRIMARY KEY REFERENCES events, xg DOUBLE PRECISION NOT NULL CHECK(xg BETWEEN 0 AND 1), outcome TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS by_player ON events(player,game);
CREATE INDEX IF NOT EXISTS by_date ON matches(played,home);
CREATE VIEW IF NOT EXISTS form AS
WITH sides AS (
SELECT id,season,played,home AS team,hg AS gf,ag AS ga FROM matches
UNION ALL SELECT id,season,played,away,ag,hg FROM matches)
SELECT *,avg(CASE WHEN gf>ga THEN 3 WHEN gf=ga THEN 1 ELSE 0 END)
OVER(PARTITION BY team ORDER BY played,id ROWS BETWEEN 5 PRECEDING AND 1 PRECEDING) AS lag5_ppg FROM sides;
CREATE VIEW IF NOT EXISTS threat AS
WITH agg AS (
 SELECT a.game,a.player,a.team,a.mins,coalesce(sum(s.xg),0) AS xg
 FROM appearances a LEFT JOIN events e ON e.player=a.player AND e.game=a.game LEFT JOIN shots s ON e.id=s.id
 GROUP BY a.game,a.player,a.team,a.mins)
SELECT *,dense_rank() OVER(PARTITION BY game,team ORDER BY xg DESC) AS team_rank FROM agg;
