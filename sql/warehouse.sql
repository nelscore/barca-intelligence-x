CREATE UNIQUE INDEX fixture ON fact_matches(season,home,away);
CREATE UNIQUE INDEX id ON fact_matches(match_id);
CREATE VIEW dim_team AS SELECT home team FROM fact_matches UNION SELECT away FROM fact_matches;
CREATE VIEW fact_team_match AS
WITH sides AS (
SELECT match_id,season,played,home team,away opponent,hg gf,ag ga,1 venue FROM fact_matches
UNION ALL SELECT match_id,season,played,away,home,ag,hg,0 FROM fact_matches)
SELECT *,gf-ga margin,CASE WHEN gf>ga THEN 3 WHEN gf=ga THEN 1 ELSE 0 END points FROM sides;
CREATE VIEW barca AS SELECT * FROM fact_team_match WHERE team='FC Barcelona';
-- Which venue accounts for the year-on-year points change?
CREATE VIEW variance AS WITH totals AS (
SELECT season,venue,SUM(points) pts,AVG(points) ppg FROM barca GROUP BY season,venue)
SELECT *,pts-LAG(pts) OVER(PARTITION BY venue ORDER BY season) change_pts FROM totals;
-- Context before and after a fixture, for retrospective reporting only
CREATE VIEW review AS SELECT *,avg(points) OVER(PARTITION BY team ORDER BY played ROWS BETWEEN 5 PRECEDING AND 1 PRECEDING) form,
lead(opponent) OVER(PARTITION BY team ORDER BY played) next_opponent FROM fact_team_match;
-- Who led on points alone?
CREATE VIEW leaders AS SELECT season,team,sum(points) pts,rank() OVER(PARTITION BY season ORDER BY sum(points) DESC) points_rank FROM fact_team_match GROUP BY season,team;
