# Evidence and metric dictionary

## Provenance and coverage

- [OpenFootball](https://github.com/openfootball/football.json) and [Spain](https://github.com/openfootball/espana) publish public-domain results. The inherited Clean_Data sheet in dist/barca_analysis.xlsx covers 2015/16–2025/26. It contains 4,180 finished matches. An additional 64 completed fixtures came from [2026/27](https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/es.1.json), retrieved on 18 December 2026, last score 20 September. Only completed fixtures enter the result table. Additional scheduled fixtures have no outcomes. Dates are match dates without kickoff timestamps.
- All 64 added dates, teams and scores agreed with the [football-data.co.uk Spanish results file](https://www.football-data.co.uk/mmz4281/2627/SP1.csv) after name normalization. Used privately for cross-checking only. No third-party market fields enter the product. No authenticated data API was necessary. No credentials, unverified transfer feeds or unapproved bulk redistribution.
- [StatsBomb Open Data](https://github.com/statsbomb/open-data), competition 11, seasons 42 and 90, 33 and 35 selected games. Credit StatsBomb and retain its supplied mark when using this research. Review the [provider terms](https://github.com/statsbomb/open-data/blob/master/LICENSE.pdf) before reuse. Match, lineup and event files are downloaded locally. The distribution contains derived research views and inherited visualizations. Provider samples cover Messi appearances and cannot represent the full league or an unbiased squad. Coverage ends 16 May 2021. The 138 SHA-256 entries pin the inputs even if upstream main changes.
- [World Cup player data](https://github.com/jfjelstul/worldcup) © 2023 Joshua C. Fjelstul, Ph.D. The 13 selected DOB records in snapshots/ages.csv were linked manually to provider IDs. This adapted subset and derived ages are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode). Ages are approximate years at the season-ending 30 June. Missing ages remain unknown.
- [Messi photograph by Jeroen Bennink](https://commons.wikimedia.org/wiki/File:Lionel_Messi,_2011.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Cropped and tinted in the interface. Third-party club marks identify teams. Font notices are in dist. No official relationship is implied.

## Relational grain

| Relation | Key and interpretation |
|---|---|
| competitions, seasons, teams | Competition ID, season starting year and canonical team text respectively |
| matches | Stable internal id, unique season / home / away. Played date, hg and ag in goals. Optional sb match ID and event-plus-lineup digest |
| players | StatsBomb ID and recorded name, including unused substitutes |
| appearances | Game and player. Side, main role and estimated minutes from position spans including stoppage |
| events | Provider UUID and unique game sequence. Team, optional player, type, minute, possession sequence, coordinates, pass recipient and completion |
| shots | Event UUID, provider xG in [0,1] and shot outcome |
| form | Team-game rolling prior five league points per game. First game null. SQL history spans season boundaries |
| threat | Appearance-level sum of shot xG including zero-shot players, dense rank within team and game |

The SQL lives in sql/football.sql. PostgreSQL uses batched COPY, foreign keys, date and player indexes. Python also computes marts directly from the checked stream in the load transaction. Corrections trigger review. Cache raw data outside the public directory. Snapshot refresh is an explicit research release.

## Outputs and limits

- snapshots/league.csv uses 0 home win, 1 draw, 2 away win. reports/features25.csv includes audit identifiers and outcomes. Only the enumerated FEATURES enter a model. dist/probabilities.csv contains H, D, A and a separate decision label.
- Pitch coordinates use a 120 × 80 attacking frame. Each shot supplies location, xG rounded to six decimals, outcome, player and minute. xG is an estimate. Expected points equal three times win probability plus draw probability after convolving independent shot Bernoullis for each side. This ignores game state, linked rebounds and own goals. It cannot predict the same match before kickoff.
- A completed pass has no provider failure outcome. Progression requires a completed gain of at least 10 x units finishing at x ≥ 60. Passing links show up to 15 frequent directed combinations at mean pass origins. The nine zones count attempted pass origins. Possessions count provider sequences, without time share. Pressures count actions, without inference of successful pressing.
- Player rates per 90 use sums divided by minutes times 90. Vector order is xG, passes flagged shot assist, progressive passes, pressures, successful recoveries. Dominant role by minutes groups position codes 1 as GK, 2–8 as DEF, 17 and 21–25 as FWD, others as MID. Role changes and substitution timing introduce approximation.
- At least two appearances and 135 rounded minutes qualify player–team rows. Midrank percentile = 100 × (average rank − 0.5) / cohort size. The historical outfield sample includes 29 Barça and 200 external profiles. Consistency is sample SD of progressive passes per 90 over at least three 45+ minute appearances. The xG/90 interval resamples appearances 1,000 times at four or more games. Small samples remain unstable.
- Fit = 100 minus weighted RMS percentile distance. Balanced uses equal weights. Creation weights are 2,3,2,1,1 and pressing weights are 1,1,1,3,2. All are subjective. Pair search maximizes summed fit under budget for distinct players, with lower fees breaking ties. The second profile is the most-used eligible Barça player in the selected role. Search text filters the comparison list. Role and minutes constrain the optimizer. Assumed fees in €m start at 10/15/20 for DEF/MID/FWD with +5 from 230 minutes. Edit them freely. No market values, contracts, wages or availability were observed. Depth is a 4–3–3 planning illustration with a 900-minute screen.


## Full-season scouting release

The default Recruitment view uses all 380 La Liga matches from 2015/16 in [StatsBomb season 27](https://github.com/statsbomb/open-data/blob/master/data/matches/11/27.json). We joined all ordered club pairs, checked dates and both scores against the league file, and processed 1,295,354 events and 9,168 shots. The 900-minute threshold yields 320 outfield player–club records, including 12 Barcelona references and 308 external profiles. Roles reflect the most minutes. Rates use total minutes across all roles at that club. A record covers a historical season. No current-player claim follows.

Choose the 2019–21 sample to revisit the earlier 68 games. It still powers the match and squad pages. Percentiles are calculated within each cohort. The full-season path reuses the parser without adding the 2015/16 events to the 68-game PostgreSQL mart. The combined source manifest pins 899 input files. Run python pipelines/pull.py before python pipelines/fullseason.py. No additional seasons are needed.

The 2016 fees are a retrospective comparison only. [Paco Alcácer](https://www.fcbarcelona.com/en/news/1063951/paco-alcacer-signs-for-fc-barcelona/amp) had a €30m fixed fee and €2m contingent. [Denis Suárez](https://www.fcbarcelona.com/en/news/1064606/denis-suarez-barca-is-the-best-team-i-could-play-for) had a €3.25m buyback plus €0.8m payable to Manchester City. The combined €34.05m excludes previous acquisition, variable payments, wages and representation. These terms were disclosed after the season. They are not model inputs. The broader optimizer remains illustrative.
