const $ = (id) => document.getElementById(id),
  club = "FC Barcelona",
  blue = "#2158b1",
  red = "#b0204d",
  gold = "#d89523",
  colors = [blue, gold, red];
const pages = [
    "Match Centre",
    "Predictions",
    "Tactical Analysis",
    "Squad Performance",
    "Recruitment",
    "Opponents",
    "Season History",
    "Model Lab",
    "Data & Methods",
  ],
  paths = [
    "match",
    "predict",
    "tactics",
    "squad",
    "recruit",
    "opponents",
    "history",
    "models",
    "methods",
  ];
const icons = [
  "M3 4h18v16H3z M12 4v16 M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  "M3 18l7-8 4 3 7-9m-6 0h6v6",
  "M4 6h4v4H4z M16 14h4v4h-4z M6 10v7h6m-3-3 3 3-3 3 M18 14V7h-6",
  "M9 4a4 4 0 1 0 .1 0 M2 21q0-8 7-8t7 8 M16 4q7 4 0 8m1 2q5 0 5 7",
  "M9 3a7 7 0 1 0 .1 0 M14 15l7 7",
  "M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12h8",
  "M4 7a9 9 0 1 1-1 9 M4 2v6h6 M12 6v6l4 3",
  "M2 20h20M5 17V9m7 8V3m7 14v-5",
  "M3 5a9 3 0 1 0 18 0a9 3 0 1 0-18 0M3 5v14q9 5 18 0V5M3 12q9 5 18 0",
];
let FullSeason, L, S, P, years, league, pg;
const state = {
  match: 2194,
  side: 1,
  mode: "Shots",
  role: "MID",
  target: 8118,
  player: 5503,
  cohort: "League",
  minimum: 900,
  budget: 45,
  season: 2025,
  opp: "Real Madrid",
  home: club,
  away: "Real Madrid",
  model: "DC",
  split: "test",
  cls: 1,
  tweak: 0,
  focus: "Balanced",
  search: "",
  slot: "FWD",
};
const st = state,
  fmt = (n, d = 2) => Number(n).toFixed(d),
  rate = (n) => fmt(n * 100, 1) + "%",
  sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
  avg = (a, f) => sum(a, f) / a.length;
const sel = (id, a, v = st[id]) =>
  `<select aria-label="${id}" data-set="${id}">${a
    .map((o) => {
      let [k, t] = Array.isArray(o) ? o : [o, o];
      return `<option value="${k}" ${k == v ? "selected" : ""}>${t}</option>`;
    })
    .join("")}</select>`;
const btn = (k, v, t) =>
  `<button data-set="${k}" value="${v}" class="${v == st[k] ? "active" : ""}">${t}</button>`;
const row = (a, b) => `<div class="row">${a}${b}</div>`,
  note = (s) => `<div class="note">${s}</div>`,
  head = (t, s, c = "") =>
    `<div class="head"><div><h1>${t}</h1><p>${s}</p></div>${c}</div>`;
const card = (t, b, c = "") =>
    `<div class="card">${row("<h2>" + t + "</h2>", c)}${b}</div>`,
  grid = (a, b) => `<div class="grid">${a}${b}</div>`,
  full = (s) => '<div class="full">' + s + "</div>";
const tiles = (a) =>
  `<div class="kpis">${a.map(([t, n, s]) => `<div class="tile"><span>${t}</span><b>${n}</b><small>${s}</small></div>`).join("")}</div>`;
const table = (h, a) =>
  `<div class="scroll"><table><thead><tr>${h
    .split("|")
    .map((x) => "<th>" + x + "</th>")
    .join(
      "",
    )}</tr></thead><tbody>${a.map((r) => "<tr>" + r.map((x) => "<td>" + x + "</td>").join("") + "</tr>").join("")}</tbody></table></div>`;
const bars = (a, c = colors) =>
  `<div class="bar">${a.map((w, i) => `<i style="width:${100 * w}%;background:${c[i]}"></i>`).join("")}</div>`;
const key = (a, c = colors) =>
  `<div class="key">${a.map((v, i) => `<span><i class="dot" style="background:${c[i]}"></i>${v}</span>`).join("")}</div>`;
const short = (n) =>
  ({
    "FC Barcelona": "Barcelona",
    "Real Madrid": "Real Madrid",
    "Real Valladolid": "Valladolid",
    "Deportivo Alavés": "Alavés",
  })[n] || n;
const badge = (n) =>
  n == club || n == "Real Madrid"
    ? `<img src="${n == club ? "crest" : "madrid"}.svg" alt="">`
    : `<b class="badge">${n.slice(0, 3).toUpperCase()}</b>`;
const versus = (n, score) =>
  `<div class="match"><div>${badge(n[0])}${short(n[0])}</div><div><div class="score">${score}</div><small>${score == "vs" ? "SCENARIO" : "FULL TIME"}</small></div><div>${badge(n[1])}${short(n[1])}</div></div>`;
const fixture = () => S.matches.find((t) => t.id == st.match);
function pitch(t) {
  let nodes = "",
    points = [],
    overlay = "",
    info = "Select an attempt for player, minute and outcome.";
  if (st.mode == "Shots") {
    points = t.shots.map(
      ([x, y, v, out, name, min], i) =>
        `<circle tabindex="0" data-i="${i}" cx="${x}" cy="${y}" r="${1.1 + Math.sqrt(v) * 3.3}" fill="${out == "Goal" ? "#ffca4c" : "#43cddd"}" fill-opacity=".9" stroke="white" stroke-width=".33"><title>${name} · ${min}′ · ${out} · ${fmt(v, 3)} xG</title></circle>`,
    );
    info =
      key(
        ["Goal", "Other shot", "Size reflects xG"],
        ["#edaf24", "#31b5c9", "#91a1b6"],
      ) + '<div id="detail">Select a shot to inspect the attempt.</div>';
  } else if (st.mode == "Passing") {
    let used = new Set();
    for (let [a, b, n, x, y, u, v] of t.links) {
      overlay += `<path d="M${x} ${y}L${u} ${v}" stroke="#8ee2df" stroke-width="${n / 20 + 0.35}" opacity=".75"><title>${a} → ${b} · ${n}</title></path>`;
      for (let [name, c, d] of [
        [a, x, y],
        [b, u, v],
      ])
        if (!used.has(name)) {
          used.add(name);
          nodes += `<circle cx="${c}" cy="${d}" r="2" fill="#ffd170"/><text x="${c}" y="${d - 3}" text-anchor="middle" fill="white" font-size="2.6">${name.split(" ").slice(-1)}</text>`;
        }
    }
    info =
      "Top directed combinations by completions. Positions show average pass origins.";
  } else {
    overlay = t.zones
      .map(
        (n, i) =>
          `<rect x="${(i % 3) * 40}" y="${(Math.floor(i / 3) * 80) / 3}" width="40" height="26.67" fill="#fac150" opacity="${(n / Math.max(...t.zones)) * 0.87}"/><text x="${(i % 3) * 40 + 20}" y="${(Math.floor(i / 3) * 80) / 3 + 15}" fill="white" font-size="5" text-anchor="middle">${n}</text>`,
      )
      .join("");
    info = "Pass attempts by origin zone. Each side attacks to the right.";
  }
  return `<svg class="pitch" viewBox="-4 -4 128 88" aria-label="Football pitch, attacking right">${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 20}" width="10" height="80" fill="#ffffff08"/>`).join("")}<g stroke="#8dcbc4" stroke-width=".32" fill="none"><rect width="120" height="80"/><path d="M60 0v80 M0 18h18v44H0 M120 18h-18v44h18 M0 30h6v20H0 M120 30h-6v20h6 M0 36h-2v8h2 M120 36h2v8h-2 M18 32a10 10 0 0 1 0 16 M102 32a10 10 0 0 0 0 16"/><circle cx="60" cy="40" r="10"/><circle cx="60" cy="40" r=".5"/><circle cx="12" cy="40" r=".5"/><circle cx="108" cy="40" r=".5"/></g>${overlay}${points.join("")}${nodes}</svg><div class="hint">${info}</div>`;
}
function match() {
  let m = fixture(),
    j = m.teams.indexOf(club),
    t = m.sides[j],
    o = m.sides[1 - j],
    v = m.sides[st.side],
    diff = m.score[j] - m.score[1 - j];
  let select = sel(
    "match",
    S.matches
      .slice()
      .reverse()
      .map((g) => [
        g.id,
        g.date + " · " + short(g.teams.find((n) => n != club)),
      ]),
  );
  let compare = [
    ["Expected goals", (x) => x.xg, 2],
    ["Shots", (x) => x.shots.length, 0],
    ["Completed passes", (x) => x.ok, 0],
    ["Progressive passes", (x) => x.progress, 0],
    ["Pressure events", (x) => x.press, 0],
    ["Possession sequences", (x) => x.poss, 0],
  ];
  let txt = compare
    .map(([n, f, d]) => {
      let a = f(t),
        b = f(o);
      return `<div class="compare">${row('<b class="blue">' + fmt(a, d) + "</b>", n + '<b class="red">' + fmt(b, d) + "</b>")}${bars([a / (a + b || 1), b / (a + b || 1)], [blue, red])}</div>`;
    })
    .join("");
  let verdict =
    t.xg > o.xg
      ? "Barcelona led on chance quality"
      : "Opposition led on chance quality";
  return (
    head(
      pg == 2 ? "Tactical Analysis" : "Executive Match Centre",
      "68 selected Barcelona fixtures · La Liga 2019/20 & 2020/21",
      select,
    ) +
    (pg == 2
      ? ""
      : `<div class="hero"><div><div class="eyebrow">LA LIGA　 /　 ${m.date}　 /　 ${j ? "AWAY" : "HOME"}</div>${versus(m.teams, m.score.join(" : "))}</div><div class="story"><div class="eyebrow">MATCH READING</div><h3>${verdict}</h3><p>${fmt(t.xg)} vs ${fmt(o.xg)} xG. Barça earned ${diff > 0 ? 3 : diff < 0 ? 0 : 1} points against ${fmt(t.xp)} expected from the shots taken.</p></div></div>` +
        tiles([
          [
            "Barça shots",
            t.shots.length,
            fmt(t.xg / t.shots.length, 3) + " xG per shot",
          ],
          [
            "Pass completion",
            rate(t.ok / t.passes),
            t.ok + " of " + t.passes + " passes",
          ],
          ["Progressive passes", t.progress, "Completed · +10 units"],
          ["Pressure events", t.press, "Event count, not success"],
        ])) +
    grid(
      card(
        st.mode == "Shots"
          ? "Shot map"
          : st.mode == "Passing"
            ? "Passing network"
            : "Tactical zones",
        `<div class="control">${["Shots", "Passing", "Zones"].map((n) => btn("mode", n, n)).join("")}</div>` +
          pitch(v),
        sel(
          "side",
          m.teams.map((n, i) => [i, short(n)]),
        ),
      ),
      card(
        "Team comparison",
        key(["Barcelona", short(m.teams[1 - j])], [blue, red]) + txt,
      ),
    ) +
    full(
      card(
        "Event detail",
        st.mode == "Passing"
          ? table(
              "Passer|Recipient|Completed",
              v.links.map((a) => a.slice(0, 3)),
            )
          : table(
              "Player|Min|xG|Outcome",
              v.shots.map((a) => [a[4], a[5], fmt(a[2], 3), a[3]]),
            ),
        `<a href="https://github.com/statsbomb/open-data/blob/master/data/events/${m.sb}.json">StatsBomb ↗</a>`,
      ),
    )
  );
}

const metrics = [
  "Shot xG",
  "Shot assists",
  "Progression",
  "Pressures",
  "Recoveries",
];
const pool = () => S.players.filter((p) => p.pct && p.role != "GK"),
  teamPool = () => pool().filter((p) => p.team == club);
function radar(a, b) {
  const pt = (i, r) => [
      160 + Math.sin(i * 1.256637) * r,
      126 - Math.cos(i * 1.256637) * r,
    ],
    poly = (v, c) =>
      `<polygon points="${v.map((x, i) => pt(i, x * 0.89).join(",")).join(" ")}" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="1.7"/>`;
  return `<svg class="radar" viewBox="0 0 320 245">${[25, 50, 75, 100].map((r) => poly(Array(5).fill(r), "#a1b9d3")).join("")}${metrics.map((n, i) => `<text x="${pt(i, 111)[0]}" y="${pt(i, 111)[1]}" font-size="10" fill="#26426b" text-anchor="middle">${n}</text>`).join("")}${poly(a.pct, blue)}${b ? poly(b.pct, red) : ""}</svg>`;
}
function profile(a, b) {
  return card(
    "Position percentiles",
    key([a.name, ...(b ? [b.name] : [])], [blue, red]) +
      radar(a, b) +
      table(
        "Per 90|Reference|" + (b ? "Candidate" : "Percentile"),
        metrics.map((n, i) => [
          n,
          fmt(a.rates[i]),
          b ? fmt(b.rates[i]) : a.pct[i],
        ]),
      ) +
      note(
        a.peers +
          " same-role player–club records. A higher event rate can reflect role or game state.",
      ),
  );
}
function squad() {
  let a = teamPool().find((p) => p.id == st.player);
  let depth = ["DEF", "MID", "FWD"].map((r) => {
    let x = teamPool().filter((p) => p.role == r),
      n = x.filter((p) => p.minutes >= 900).length;
    return [r, x.length, n, Math.max(0, { DEF: 8, MID: 6, FWD: 6 }[r] - n)];
  });
  return (
    head(
      "Squad Performance",
      "Outfield players · Minimum 135 rounded minutes in at least two sampled games",
      sel(
        "player",
        teamPool().map((p) => [p.id, p.name]),
      ),
    ) +
    tiles([
      ["Appearances", a.games, "Selected matches"],
      ["Minutes", a.minutes, "Includes stoppage"],
      ["Goals", a.goals, "Shot events"],
      ["Completed passes", rate(a.completion), a.role],
    ]) +
    grid(
      profile(a),
      card(
        "Age & contribution",
        table(
          "Season|Age|Min|xG/90|Progress/90",
          a.trend.map(([yr, age, m, x, y, z]) => [
            yr + "/" + String(yr + 1).slice(-2),
            age ?? "—",
            m,
            fmt(x),
            fmt(z),
          ]),
        ) +
          note(
            "95% match bootstrap for xG/90 · " +
              (a.interval ? a.interval.join(" – ") : "fewer than four games") +
              "<br>SD of progressive passes per 90 in 45+ minute appearances · " +
              (a.sd == null ? "insufficient sample" : fmt(a.sd)),
          ) +
          "<p>Age at season end, 30 June. Missing ages remain blank. " +
          credit() +
          "</p><br><h2>Depth stress test</h2>" +
          table("Unit|Pool|900+ min|Gap", depth) +
          "<p>Illustrative two-deep 4-3-3 targets across two seasons. This flags thin evidence, not current roster vacancies.</p>",
      ),
    ) +
    full(
      card(
        "Player comparison",
        table(
          "Barcelona|Role|Minutes|Goals|xG/90|Press/90|Progress/90",
          teamPool()
            .sort((a, b) => b.minutes - a.minutes)
            .map((v) => [
              btn("player", v.id, v.name),
              v.role,
              v.minutes,
              v.goals,
              fmt(v.rates[0]),
              fmt(v.rates[3]),
              fmt(v.rates[2]),
            ]),
        ),
      ),
    )
  );
}
const credit = () =>
  '<a href="https://github.com/jfjelstul/worldcup">© 2023 Joshua C. Fjelstul, Ph.D.</a> · DOB subset linked to player IDs, ages derived · <a href="https://creativecommons.org/licenses/by-sa/4.0/legalcode">CC BY-SA 4.0</a>';
const candidates = () => (st.cohort === "League" ? FullSeason.players : pool()),
  references = () => candidates().filter((p) => p.team === club),
  fees = {},
  token = (p) => st.cohort + "-" + p.id + "-" + p.team;
function shortlist(a) {
  let weights = {
    Balanced: [1, 1, 1, 1, 1],
    Creation: [2, 3, 2, 1, 1],
    Pressing: [1, 1, 1, 3, 2],
  }[st.focus];
  return candidates()
    .filter(
      (p) => p.role == a.role && p.team != club && p.minutes >= st.minimum,
    )
    .map((p) => {
      let diff = Math.sqrt(
          sum(
            weights.map((w, i) => w * (a.pct[i] - p.pct[i]) ** 2),
            (x) => x,
          ) / sum(weights, (x) => x),
        ),
        fit = 100 - diff;
      let fee =
        fees[token(p)] ??
        { FWD: 20, DEF: 10, MID: 15 }[p.role] + (p.minutes >= 230 ? 5 : 0);
      return { ...p, fit, fee };
    })
    .sort((a, b) => b.fit - a.fit);
}
function recruit() {
  const complete = st.cohort === "League";
  let targets = references().filter((p) => p.role == st.role),
    a = targets.find((x) => x.id == st.target) || targets[0];
  let all = shortlist(a),
    q = all.filter((p) =>
      (p.name + " " + p.team).toLowerCase().includes(st.search.toLowerCase()),
    );
  let b = q.find((p) => token(p) == st.pick) || q[0];
  let other = references()
    .filter((p) => p.role == st.slot)
    .sort((x, y) => y.minutes - x.minutes)[0];
  let pairs = [],
    alt = shortlist(other);
  for (let x of all)
    for (let y of alt)
      if (x.id != y.id && x.fee + y.fee <= st.budget)
        pairs.push([x, y, x.fit + y.fit, x.fee + y.fee]);
  let best = pairs.sort((a, b) => b[2] - a[2] || a[3] - b[3])[0];
  return (
    head(
      "Player Recruitment",
      complete
        ? "2015/16 · 380 league games · 20 clubs · 308 external player–club profiles"
        : "2019–21 · Opponents in 68 selected Barcelona games",
      sel("cohort", [
        ["League", "Full league · 2015/16"],
        ["Sample", "Barça sample · 2019–21"],
      ]),
    ) +
    card(
      "Reference profile",
      `<div class="control">Role ${sel("role", ["DEF", "MID", "FWD"])}${sel(
        "target",
        targets.map((p) => [p.id, p.name]),
      )} Focus ${sel("focus", ["Balanced", "Creation", "Pressing"])} Min. minutes ${sel("minimum", complete ? [900, 1350, 1800, 2250, 2700] : [135, 180, 225, 270, 315, 360])}</div>` +
        note(
          complete
            ? "Ranks use 900+ minutes in the same role group. Check tactical context and repeat across seasons before acting. All budget inputs below are scenarios."
            : "Candidates have at most a handful of games, all against the same opponent. Validate full-season film, injuries, contracts and availability before any recruitment decision.",
        ),
    ) +
    (complete
      ? full(
          card(
            "Disclosed transfers · summer 2016",
            `<p>Compare two subsequent transactions from this cohort. These published terms are excluded from the scouting ranks and hypothetical fees.</p><p><a href="https://www.fcbarcelona.com/en/news/1063951/paco-alcacer-signs-for-fc-barcelona/amp">Paco Alcácer · Valencia</a> &nbsp; €30m fixed + up to €2m conditional &nbsp; · &nbsp; <a href="https://www.fcbarcelona.com/en/news/1064606/denis-suarez-barca-is-the-best-team-i-could-play-for">Denis Suárez · Villarreal</a> &nbsp; €3.25m buyback + €0.8m to Manchester City.</p><p>Combined 2016 commitments €34.05m before conditional fees · ${st.budget >= 34.05 ? "€" + fmt(st.budget - 34.05) + "m headroom" : "€" + fmt(34.05 - st.budget) + "m above budget"}. Excludes earlier acquisition costs, wages and agent fees. Source · FC Barcelona.</p>`,
          ),
        )
      : "") +
    grid(
      card(
        "Ranked shortlist",
        `<input aria-label="Find player or club" placeholder="Find player or club" id="search"><p>${q.length} matches · select a player or edit scenario fees (€m)</p>` +
          (b
            ? table(
                "Player|Min|Fit|€m",
                q.map((p) => [
                  btn("pick", token(p), p.name) +
                    "<br><small>" +
                    p.team +
                    "</small>",
                  p.minutes,
                  fmt(p.fit, 1),
                  `<input type="number" min="0" max="999" aria-label="Fee for ${p.name}" data-fee="${token(p)}" value="${p.fee}">`,
                ]),
              )
            : note("No matches. Lower the minute threshold or clear search.")),
      ),
      b
        ? profile(a, b)
        : card("Position percentiles", "No candidate selected."),
    ) +
    full(
      card(
        "Two-player budget optimizer",
        `<div class="control">Second unit ${sel(
          "slot",
          ["DEF", "MID", "FWD"].filter((r) => r != st.role),
        )} Budget (€m) <input aria-label="Budget" type="number" min="0" max="999" data-set="budget" value="${st.budget}"></div>` +
          (best
            ? `<h3>${best[0].name} + ${best[1].name}</h3><p>€${best[3]}m combined · €${fmt(st.budget - best[3], 1)}m remaining · ${fmt(best[2] / 2, 1)} mean fit · ${pairs.length} feasible pairs</p>`
            : note("No feasible pair at this budget.")) +
          `<p>Maximizes combined similarity to ${a.name} and ${other.name} across all eligible pairs. Search only filters the display. Assumed fees of €10/15/20m by role plus €5m for 230+ minutes are arbitrary planning inputs. No market values or wage estimates.</p>`,
      ),
    )
  );
}
function predict() {
  let clubs = [...new Set(P.map((p) => p.home))],
    v = P.find((x) => x.home == st.home && x.away == st.away),
    p = [v.H, v.D, v.A];
  return (
    head(
      "Predictive Intelligence",
      "Hypothetical matchup on 27 Sep 2026 · League state through 20 Sep · Fixed model",
      sel("home", clubs) +
        sel(
          "away",
          clubs.filter((x) => x != st.home),
        ),
    ) +
    `<div class="hero"><div>${versus([v.home, v.away], "vs")}</div><div class="story"><div class="eyebrow">MODEL　 /　 DIXON–COLES ADJUSTMENT</div><h3>${["Home win", "Draw", "Away win"][p.indexOf(Math.max(...p))]} · ${rate(Math.max(...p))}</h3><p>All 380 pairings use one reference date. These probabilities are a historical scenario.</p></div></div>` +
    grid(
      card(
        "Outcome probabilities",
        p
          .map(
            (z, i) =>
              `<div class="compare">${row(["Home win", "Draw", "Away win"][i], "<b>" + rate(z) + "</b>")}${bars([z], [colors[i]])}</div>`,
          )
          .join("") +
          note(
            "Probabilities are separate from the draw-sensitive decision policy in Model Lab.",
          ),
      ),
      card(
        "Pre-match signals",
        table("Input|Home|Away", [
          ["Last five PPG", ...v.form.map((x) => fmt(x))],
          ["Days since league match", ...v.rest],
          ["Elo edge", fmt(v.elo, 0), "—"],
        ]) +
          "<p>Rest is capped at 30 days. Domestic cups, European fixtures and injuries are unavailable. These inputs describe the fixture, without assigning causal effects.</p>",
      ),
    ) +
    full(
      card(
        "Historical replay · same pairing",
        table(
          "Date|H|D|A|Final score",
          L.rows
            .filter((r) => r.home == v.home && r.away == v.away)
            .map((r) => [
              r.date,
              rate(r.H),
              rate(r.D),
              rate(r.A),
              r.hg + " – " + r.ag,
            ]),
        ) + "<p>Only fixtures in the two evaluation windows are shown.</p>",
      ),
    )
  );
}

const season = (y) => y + "/" + String(y + 1).slice(-2);
function historyPage() {
  let opp = pg == 5,
    teams = [...new Set(league.map((t) => t.opponent))].sort(),
    v = league.filter((t) =>
      opp ? t.opponent == st.opp : t.season == st.season,
    ),
    s = years.map((y) => [
      y,
      sum(
        league.filter((t) => t.season == y),
        (r) => r.points,
      ),
    ]);
  let rows = v
    .slice()
    .reverse()
    .map((t) => [
      t.played,
      t.opponent,
      +t.venue ? "Home" : "Away",
      t.gf + " – " + t.ga,
      t.points,
    ]);
  return (
    head(
      opp ? "Opponent Intelligence" : "Historical Performance",
      "Barcelona · 418 completed league fixtures · 2015/16 to 2025/26",
      opp
        ? sel("opp", teams)
        : sel(
            "season",
            years.map((y) => [y, season(y)]),
          ),
    ) +
    tiles([
      ["Matches", v.length, "League only"],
      [
        "Points",
        sum(v, (t) => t.points),
        fmt(avg(v, (t) => t.points)) + " per game",
      ],
      ["Goals scored", sum(v, (t) => t.gf), "Against " + sum(v, (t) => t.ga)],
      [
        "Win rate",
        rate(v.filter((t) => t.points == 3).length / v.length),
        "Draws " + v.filter((t) => t.points == 1).length,
      ],
    ]) +
    grid(
      opp
        ? card(
            "Opponent comparison",
            table(
              "Opponent|N|Barça PPG|Goal diff",
              teams
                .map((n) => {
                  let a = league.filter((r) => r.opponent == n);
                  return [
                    btn("opp", n, n),
                    a.length,
                    avg(a, (r) => r.points),
                    sum(a, (r) => r.gf - r.ga),
                  ];
                })
                .sort((a, b) => a[2] - b[2])
                .map(([n, l, p, d]) => [n, l, fmt(p), d]),
            ),
          )
        : card(
            "League points by starting year",
            `<div class="cols">${s.map(([y, n]) => `<button style="height:${n}%" data-set="season" value="${y}" class="${y == st.season ? "active" : ""}"><span>${n}</span><em>${String(y).slice(2)}</em></button>`).join("")}</div>` +
              note(
                "Home advantage across 11 paired seasons · +" +
                  fmt(L.stats.venueGap, 3) +
                  " PPG, 95% CI " +
                  L.stats.ci.map((t) => fmt(t, 3)).join(" to ") +
                  ", paired t-test p = " +
                  fmt(L.stats.p, 4) +
                  ".",
              ) +
              `<p>Opponent Elo and Barcelona points · r = ${fmt(L.stats.teamR, 3)}. Simple regression estimates ${fmt(L.stats.slope100, 3)} PPG per +100 opponent Elo. Descriptive, without controlling for venue or era.</p>`,
          ),
      card("Barcelona results", table("Date|Opponent|Venue|Score|Pts", rows)),
    ) +
    full(
      card(
        "Home and away",
        table(
          "Venue|Played|PPG|GF / match|GA / match",
          [1, 0].map((j) => {
            let g = v.filter((t) => t.venue == j);
            return [
              j ? "Home" : "Away",
              g.length,
              ...["points", "gf", "ga"].map((k) => fmt(avg(g, (r) => r[k]))),
            ];
          }),
        ),
      ),
    )
  );
}
function models() {
  let s = st.split,
    m = L.scores[st.model][s],
    policy = s == "test" ? L.policy : L.laterPolicy,
    base = L.scores[L.best][s],
    cls = ["Home", "Draw", "Away"],
    b = m.calibration[st.cls];
  let weight = policy.matrix.reduce((a, v) => a + v[1], 0);
  return (
    head(
      "Model Evaluation Lab",
      "Selected on 2022/23 and 2023/24 walk-forward loss",
      sel("split", [
        ["test", "2024–26 · 760 matches"],
        ["later", "2026/27 · 64 matches"],
      ]),
    ) +
    tiles([
      [
        "Inspecting",
        st.model,
        st.model == L.best ? "Validation pick" : "Comparator",
      ],
      ["Log loss", fmt(m.loss, 4), "Lower is better"],
      ["Brier score", fmt(m.brier, 4), "Sum over classes"],
      ["Macro F1", fmt(m.macro, 3), "Unweighted argmax"],
    ]) +
    grid(
      card(
        "Probability backtest",
        table(
          "Model|Val loss|Loss|Brier|F1|Accuracy",
          Object.entries(L.scores)
            .sort((a, b) => a[1][s].loss - b[1][s].loss)
            .map(([k, v]) => [
              btn("model", k, k),
              fmt(v.loss, 4),
              fmt(v[s].loss, 4),
              fmt(v[s].brier, 3),
              fmt(v[s].macro, 3),
              rate(v[s].accuracy),
            ]),
        ) +
          note(
            "DC won validation. XGB2 led the 760-game replay. Elo led the smaller later sample. DC minus Elo loss on 760 games was " +
              fmt(L.delta, 4) +
              " with a date-bootstrap 95% interval of " +
              L.ci.map((x) => fmt(x, 4)).join(" to ") +
              ".",
          ),
      ),
      card(
        "Class-level results",
        table(
          "Outcome|N|Precision|Recall|F1",
          cls.map((c, i) => [
            c,
            m[i].support,
            ...["precision", "recall", "f1-score"].map((k) => fmt(m[i][k], 3)),
          ]),
        ) +
          '<br><h2>Calibration</h2><div class="control">' +
          sel(
            "cls",
            cls.map((v, i) => [i, v]),
          ) +
          "</div>" +
          table(
            "Mean forecast|Observed|N",
            b.map(([n, p, q]) => [rate(p), rate(q), n]),
          ),
      ),
    ) +
    grid(
      card(
        "Draw policy · DC only",
        table("Decision|True draws|False alerts|Macro F1", [
          [
            "Top probability",
            base.matrix[1][1],
            base.matrix[0][1] + base.matrix[2][1],
            fmt(base.macro, 3),
          ],
          [
            "× " + L.boost,
            policy.matrix[1][1],
            weight - policy.matrix[1][1],
            fmt(policy.macro, 3),
          ],
        ]) +
          note(
            "Validation-tuned draw weighting changes the label only. More draws are detected at the cost of false alarms.",
          ),
      ),
      card(
        "XGB2 · global TreeSHAP",
        Object.entries(L.shap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(
            ([k, v]) =>
              row(k, fmt(v, 3)) +
              bars([v / Math.max(...Object.values(L.shap))]),
          )
          .join("") +
          "<p>Mean absolute raw margin contributions across classes on 760 fixtures. Explains the XGB2 challenger only.</p>",
      ),
    ) +
    full(
      card(
        "Feature drift",
        table(
          "Feature|Standardized mean shift",
          Object.entries(L.drift)
            .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
            .map(([k, v]) => [k, fmt(v, 3)]),
        ) +
          "<p>Later 64 games against the original training distribution. Early-season effects can dominate. No automatic retraining.</p>",
      ),
    )
  );
}
function methods() {
  return (
    head(
      "Data Quality & Methodology",
      "Historical snapshots · Independent football research",
    ) +
    tiles([
      ["League results", "4,244", "Through 20 Sep 2026"],
      ["Tactical games", 68, "Plus 380 for scouting"],
      ["Tactical shots", S.counts.shots, "Provider xG"],
      ["Players", S.counts.players, "Includes unused players"],
    ]) +
    grid(
      card(
        "Coverage and selection",
        "<h3>Research windows</h3><p>League history covers 4,180 matches, including 418 Barcelona fixtures. A separate later sample adds 64 completed league fixtures. The event analysis uses 68 Barcelona games from two seasons, selected by provider availability. Messi appears in every one. Recruitment also includes all 380 matches in 2015/16 from StatsBomb, with 1,295,354 events and 9,168 shots. Each cohort has independent position ranks.</p><p>All features precede the match date. We fit through 2021/22 and 2022/23 in two validation folds and freeze coefficients after 2023/24. Team states update across dates. Retrospective results are unsuitable for live decisions.</p>" +
          note(
            "The most recent league observation is 20 Sep 2026. Event coverage ends 16 May 2021. No automatic live feed.",
          ),
      ),
      card(
        "Definitions & limits",
        "<p>Expected points use independent Bernoulli shots with StatsBomb xG. They describe observed chances after the game. Pressures count recorded actions. Progression means a completed pass gaining 10+ x units into the attacking half on a 120 × 80 pitch.</p><p>Similarity equals 100 minus weighted root mean square distance between five position percentiles. Goalkeepers are excluded. Percentiles use pooled player–club records. Minutes incorporate stoppage. A tiny sample can yield extreme rates.</p><p>" +
          credit() +
          "</p>",
      ),
    ) +
    full(
      card(
        "Downloads & evidence",
        '<div class="control"><a class="link" href="probabilities.csv">824 forecasts</a><a class="link" href="management.xlsx">Excel workbook</a><a class="link" href="review.pdf">Previous case study</a><a class="link" href="review.html">Simulation archive</a><a class="link" href="lab.json">Model metrics</a></div><p>Older case studies and dashboards use distinct benchmark versions. Their numbers remain frozen.</p>',
      ),
    )
  );
}
function render() {
  pg = Math.max(0, paths.indexOf(location.hash.slice(1)));
  document.querySelector("nav").innerHTML = pages
    .map(
      (t, i) =>
        (i == 0
          ? "<label>MATCHDAY</label>"
          : i == 3
            ? "<label>SPORTING DEPT.</label>"
            : i == 6
              ? "<label>RESEARCH</label>"
              : "") +
        `<a href="#${paths[i]}" class="${pg == i ? "active" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="${icons[i]}"/></svg>${t}</a>`,
    )
    .join("");
  $("app").innerHTML = [
    match,
    predict,
    match,
    squad,
    recruit,
    historyPage,
    historyPage,
    models,
    methods,
  ][pg]();
  if ($("search")) $("search").value = st.search;
}
function update(t) {
  if (t.dataset.fee) {
    fees[t.dataset.fee] = Math.min(999, Math.max(0, +t.value));
    render();
    return;
  }
  let k = t.dataset.set;
  if (!k) return;
  st[k] = [
    "side",
    "minimum",
    "target",
    "player",
    "match",
    "season",
    "cls",
    "budget",
  ].includes(k)
    ? +t.value
    : t.value;
  if (k === "cohort") {
    st.minimum = st.cohort === "League" ? 900 : 135;
    st.search = "";
    st.target = null;
    st.pick = null;
  }
  if (k == "home" && st.home == st.away)
    st.away = P.find((x) => x.home == st.home).away;
  if (k == "role" && st.slot == st.role)
    st.slot = st.role == "FWD" ? "MID" : "FWD";
  if (k == "match") st.side = fixture().teams.indexOf(club);
  if (k == "budget") st.budget = Math.min(999, Math.max(0, st.budget));
  if (["role", "target", "minimum"].includes(k)) {
    st.search = "";
    st.pick = null;
  }
  render();
}
function shot(t) {
  if (t.dataset.i !== undefined && $("detail"))
    $("detail").textContent = t.querySelector("title").textContent;
}
document.addEventListener("click", (e) => {
  shot(e.target);
  let t = e.target.closest("button");
  if (t) update(t);
});
document.addEventListener("focusin", (e) => shot(e.target));
document.addEventListener("change", (e) => {
  if (e.target.id == "search") {
    st.search = e.target.value;
    render();
  } else update(e.target);
});
async function init() {
  const get = async (url) => {
    let r = await fetch(url);
    if (!r.ok) throw Error(url);
    return r.json();
  };
  [FullSeason, L, S, P, league] = await Promise.all(
    ["season15.json", "lab.json", "scout.json", "pairs.json", "club.json"].map(
      get,
    ),
  );
  years = [...new Set(league.map((r) => r.season))];
  if (location.hash && !paths.includes(location.hash.slice(1))) {
    location.replace("review.html" + location.search + location.hash);
    return;
  }
  render();
  window.onhashchange = () => {
    render();
    scrollTo(0, 0);
  };
}
init().catch((e) => {
  $("app").textContent =
    "Could not load the research snapshots. Serve dist over HTTP and retry.";
  console.error(e);
});
