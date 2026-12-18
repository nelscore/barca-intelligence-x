-- Historical examples only. Original PostgreSQL tables are not included. For executable SQL use sql/warehouse.sql in the review package.
-- 1. record by season
SELECT season, count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY season ORDER BY 1;

-- 2. goal balance by season
SELECT season, avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY season ORDER BY 1;

-- 3. defence by season
SELECT season, avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY season ORDER BY 1;

-- 4. volatility by season
SELECT season, stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY season ORDER BY 1;

-- 5. upsets by season
SELECT season, count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY season ORDER BY 1;

-- 6. record by opponent
SELECT opponent, count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY opponent ORDER BY 1;

-- 7. goal balance by opponent
SELECT opponent, avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY opponent ORDER BY 1;

-- 8. defence by opponent
SELECT opponent, avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY opponent ORDER BY 1;

-- 9. volatility by opponent
SELECT opponent, stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY opponent ORDER BY 1;

-- 10. upsets by opponent
SELECT opponent, count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY opponent ORDER BY 1;

-- 11. record by venue
SELECT venue, count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY venue ORDER BY 1;

-- 12. goal balance by venue
SELECT venue, avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY venue ORDER BY 1;

-- 13. defence by venue
SELECT venue, avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY venue ORDER BY 1;

-- 14. volatility by venue
SELECT venue, stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY venue ORDER BY 1;

-- 15. upsets by venue
SELECT venue, count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY venue ORDER BY 1;

-- 16. record by season,venue
SELECT season,venue, count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY season,venue ORDER BY 1;

-- 17. goal balance by season,venue
SELECT season,venue, avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY season,venue ORDER BY 1;

-- 18. defence by season,venue
SELECT season,venue, avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY season,venue ORDER BY 1;

-- 19. volatility by season,venue
SELECT season,venue, stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY season,venue ORDER BY 1;

-- 20. upsets by season,venue
SELECT season,venue, count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY season,venue ORDER BY 1;

-- 21. record by extract(month from played)
SELECT extract(month from played), count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY extract(month from played) ORDER BY 1;

-- 22. goal balance by extract(month from played)
SELECT extract(month from played), avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY extract(month from played) ORDER BY 1;

-- 23. defence by extract(month from played)
SELECT extract(month from played), avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY extract(month from played) ORDER BY 1;

-- 24. volatility by extract(month from played)
SELECT extract(month from played), stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY extract(month from played) ORDER BY 1;

-- 25. upsets by extract(month from played)
SELECT extract(month from played), count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY extract(month from played) ORDER BY 1;

-- 26. record by case when season<2021 then 0 else 1 end
SELECT case when season<2021 then 0 else 1 end, count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY case when season<2021 then 0 else 1 end ORDER BY 1;

-- 27. goal balance by case when season<2021 then 0 else 1 end
SELECT case when season<2021 then 0 else 1 end, avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY case when season<2021 then 0 else 1 end ORDER BY 1;

-- 28. defence by case when season<2021 then 0 else 1 end
SELECT case when season<2021 then 0 else 1 end, avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY case when season<2021 then 0 else 1 end ORDER BY 1;

-- 29. volatility by case when season<2021 then 0 else 1 end
SELECT case when season<2021 then 0 else 1 end, stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY case when season<2021 then 0 else 1 end ORDER BY 1;

-- 30. upsets by case when season<2021 then 0 else 1 end
SELECT case when season<2021 then 0 else 1 end, count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY case when season<2021 then 0 else 1 end ORDER BY 1;

-- 31. record by floor(opp_elo/100)*100
SELECT floor(opp_elo/100)*100, count(*) games,count(*) filter(where points=3) wins,sum(points) pts,avg(points) ppg FROM barca GROUP BY floor(opp_elo/100)*100 ORDER BY 1;

-- 32. goal balance by floor(opp_elo/100)*100
SELECT floor(opp_elo/100)*100, avg(gf) attack,avg(ga) defence,sum(margin) balance FROM barca GROUP BY floor(opp_elo/100)*100 ORDER BY 1;

-- 33. defence by floor(opp_elo/100)*100
SELECT floor(opp_elo/100)*100, avg((ga=0)::int) shutout_rate,avg((ga>=3)::int) heavy_concessions FROM barca GROUP BY floor(opp_elo/100)*100 ORDER BY 1;

-- 34. volatility by floor(opp_elo/100)*100
SELECT floor(opp_elo/100)*100, stddev_samp(margin) spread,max(margin) best,min(margin) worst FROM barca GROUP BY floor(opp_elo/100)*100 ORDER BY 1;

-- 35. upsets by floor(opp_elo/100)*100
SELECT floor(opp_elo/100)*100, count(*) filter(where elo>opp_elo and points=0) upset_losses,count(*) filter(where elo<opp_elo and points=3) upset_wins FROM barca GROUP BY floor(opp_elo/100)*100 ORDER BY 1;

-- 36. Archived goal-difference ranking only. La Liga uses head-to-head rules.
SELECT * FROM ladder WHERE position=1 ORDER BY season;

-- 37. Clásico results
SELECT played,venue,gf,ga FROM barca WHERE opponent='Real Madrid' ORDER BY played;

-- 38. Player finishing
SELECT player,sum(xg),count(*),count(*) filter(where result='Goal') FROM shots GROUP BY player;

-- 39. Passing partnerships
SELECT sender,receiver,completed FROM passes ORDER BY completed DESC LIMIT 10;

-- 40. Elo leaders
SELECT team,max(elo) peak FROM results GROUP BY team ORDER BY peak DESC;

-- 41. Running point total
SELECT played,sum(points) OVER(PARTITION BY season ORDER BY played) FROM barca;

-- 42. Comeback after defeat
WITH t AS (SELECT *,lag(points) OVER(ORDER BY played) previous FROM barca) SELECT avg(points) FROM t WHERE previous=0;

-- 43. Title gap
SELECT season,max(pts)-max(pts) FILTER(WHERE team='FC Barcelona') FROM ladder GROUP BY season;

-- 44. Draw probability calibration
SELECT floor(pd*10),avg(pd),avg((outcome=1)::int) FROM predictions JOIN fact_matches USING(match_id) GROUP BY 1;

-- 45. Feature quality
SELECT season,min(h_rest),max(a_games) FROM match_features JOIN fact_matches USING(match_id) GROUP BY season;

-- 46. avg(ph) by model and split
SELECT model,split,avg(ph) FROM predictions JOIN fact_matches USING(match_id) GROUP BY model,split ORDER BY 1,2;

-- 47. avg(pd) by model and split
SELECT model,split,avg(pd) FROM predictions JOIN fact_matches USING(match_id) GROUP BY model,split ORDER BY 1,2;

-- 48. avg(pa) by model and split
SELECT model,split,avg(pa) FROM predictions JOIN fact_matches USING(match_id) GROUP BY model,split ORDER BY 1,2;

-- 49. avg(-ln(CASE outcome WHEN 0 THEN ph WHEN 1 THEN pd ELSE pa END)) by model and split
SELECT model,split,avg(-ln(CASE outcome WHEN 0 THEN ph WHEN 1 THEN pd ELSE pa END)) FROM predictions JOIN fact_matches USING(match_id) GROUP BY model,split ORDER BY 1,2;

-- 50. Archived tie-inclusive score, which can credit tied maxima. avg((greatest(ph,pa,pd)=CASE outcome WHEN 0 THEN ph WHEN 1 THEN pd ELSE pa END)::int) by model and split
SELECT model,split,avg((greatest(ph,pa,pd)=CASE outcome WHEN 0 THEN ph WHEN 1 THEN pd ELSE pa END)::int) FROM predictions JOIN fact_matches USING(match_id) GROUP BY model,split ORDER BY 1,2;

-- 51. avg(power(pd-(outcome=1)::int,2)) by model and split
SELECT model,split,avg(power(pd-(outcome=1)::int,2)) FROM predictions JOIN fact_matches USING(match_id) GROUP BY model,split ORDER BY 1,2;

