const paths = [
  "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  "M3 20V4M3 20h18M6 15l5-6 4 3 6-8",
  "M3 3l4 1 14 15-2 2L4 7zM15 8l3-4 3-1-1 4-3 3M9 15l-6 5 1 1 6-5M4 14l6 6M20 14l-6 6",
  "M2 5h20v14H2zM12 5v14M2 9h3v6H2M22 9h-3v6h3M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  "M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8",
  "M3 20V10h4v10zM10 20V4h4v16zM17 20v-8h4v8z",
  "M8 5l-6 7 6 7M16 5l6 7-6 7M14 3l-4 18",
  "M12 3v12M7 10l5 5 5-5M3 16v5h18v-5",
  "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
  "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12l8-8",
  "M4 4h16v16H4zM7 12h10M12 7v10",
  "M7 3h10v7a5 5 0 0 1-10 0zM7 5H3q0 7 5 7M17 5h4q0 7-5 7M12 15v5M8 21h8",
];
const icon = (n) =>
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[n] +
    '"/></svg>',
  names = [
    "Season race",
    "Seasons",
    "Rivals",
    "Forecasts archive",
    "Forecasts",
    "Models",
    "Data room",
    "Match centre",
  ],
  slugs = [
    "overview",
    "seasons",
    "opponents",
    "tactics",
    "lab",
    "models",
    "data",
    "centre",
  ];
function tech() {
  return (
    '<div class="stack">' +
    [
      [
        "PostgreSQL · archive",
        "51 SQL examples. Original PostgreSQL schema and dbt tests unavailable.",
        "queries.sql",
        "Download SQL",
      ],
      [
        "Excel · archive",
        "Seven worksheets with a season selector and charts. See the review package for an M import script.",
        "barca_analysis.xlsx",
        "Download Excel",
      ],
      [
        "Python · pandas · SciPy",
        "11 paired season averages show a home advantage of 0.39 points per match.",
        "Barca-Case-Study.pdf",
        "Read case study",
      ],
      [
        "Model archive",
        "Six saved results on 760 test fixtures. The reported 39 inputs cannot be verified.",
        "#models",
        "Compare models",
      ],
      [
        "XGBoost · TreeSHAP",
        "See how pre-match statistics influence the XGBoost win score alongside the forest forecast.",
        "#lab",
        "Explore forecasts",
      ],
      [
        "StatsBomb · Python",
        "Shot locations, xG and passing combinations for the 11 Clásicos from 2015 to 2021.",
        "#centre",
        "Inspect events",
      ],
      [
        "Scenario archive",
        "38 saved scenarios. This site uses a static snapshot.",
        "#lab",
        "Try a scenario",
      ],
      [
        "Power BI · DAX",
        "DAX examples in the review package. No PBIX report.",
        "#seasons",
        "Review trends",
      ],
      [
        "OpenFootball · CSV",
        "Results verified for 38 Barça matches per season, with home and away perspectives.",
        "barca.csv",
        "Download fixtures",
      ],
    ]
      .map(
        ([t, p, l, k]) =>
          "<article><h3>" +
          t +
          "</h3><p>" +
          p +
          '</p><a href="' +
          l +
          '" ' +
          (l.startsWith("#") ? "" : "download") +
          ">" +
          k +
          " ↗</a></article>",
      )
      .join("") +
    "</div>"
  );
}
let page = 0,
  year = 2025,
  ref = 2024,
  venue = "All venues",
  matchIndex = -1,
  measure = "points",
  q = "",
  result = "All results",
  limit = 8;
const byYear = (y, v = "All venues") =>
    B.filter(
      (m) =>
        (y == 0 || m.season == y) &&
        (v == "All venues" || m.venue == +(v == "Home")),
    ),
  delta = (n) => (n > 0 ? "+" + n : String(n)),
  formatYear = (y) => (y ? season(y) : "All seasons"),
  opts = (set, current) =>
    set
      .map(
        (k) =>
          "<option " + (current == k ? "selected" : "") + ">" + k + "</option>",
      )
      .join(""),
  yearPick = (id, value, all = false) =>
    '<select aria-label="' +
    id +
    '" id="' +
    id +
    '" onchange="changeSeason(this)">' +
    opts(
      [...(all ? ["All seasons"] : []), ...years.slice().reverse().map(season)],
      formatYear(value),
    ) +
    "</select>";
$("nav").innerHTML = [7, 0, 2, 4, 5, 6]
  .map(
    (i) =>
      '<button data-page="' +
      i +
      '" onclick="go(' +
      i +
      ')">' +
      names[i] +
      "</button>",
  )
  .join("");
$("#download").innerHTML = icon(7) + "Export";
$("#download").onclick = () => $("#exports").showModal();
function go(i) {
  location.hash = slugs[i];
  if (page == i) show();
}
function changeSeason(el) {
  let n = parseInt(el.value) || 0;
  if (el.id == "season") {
    if (n === ref) ref = year || (n == 2025 ? 2024 : 2025);
    year = n;
  } else {
    if (n === year) year = ref;
    ref = n;
  }
  reset();
  show();
}
function reset() {
  q = "";
  result = "All results";
  limit = 8;
  matchIndex = -1;
}
function show() {
  page = slugs.indexOf(location.hash.slice(1));
  if (page < 0) page = 8;
  stopReplay();
  document.body.dataset.page = page;
  document.querySelectorAll("nav button").forEach((b) => {
    let i = +b.dataset.page;
    b.className = i == page ? "on" : "";
    b.setAttribute("aria-current", i == page ? "page" : "false");
    if (page == i) b.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  if (page >= 8) {
    renderX();
    window.scrollTo(0, 0);
    return;
  }
  if (page == 7) {
    $("#filters").innerHTML = "";
    arena();
    window.scrollTo(0, 0);
    return;
  }
  $("#filters").innerHTML = page
    ? "<h2>" +
      [
        "",
        "Season trends",
        "Head-to-head",
        "Tactical snapshot",
        "Forecasts",
        "Model performance",
        "Tools & data",
      ][page] +
      "</h2>" +
      row(
        [
          "",
          "",
          select(
            [...new Set(B.map((m) => m.opponent))].sort(),
            "opponent",
            chosen,
          ),
          "",
          select(
            S.filter((s) => s.venue == "Home").map((s) => s.opponent),
            "opponent",
            "Real Madrid",
          ) +
            " " +
            select(["Home", "Away"], "venue"),
          select(["test", "validation"], "split"),
          "",
        ][page],
      )
    : '<div class="scope"><i></i>LA LIGA　 /　 SEASON EXPLORER　<a href="#seasons">Season totals ↗</a></div><div class="choices">' +
      yearPick("season", year, true) +
      (year ? " vs " + yearPick("comparison", ref) : "") +
      '<select id="location" aria-label="Venue" onchange="venue=this.value;reset();draw()">' +
      opts(["All venues", "Home", "Away"], venue) +
      "</select></div>";
  draw();
  window.scrollTo(0, 0);
}
window.onhashchange = show;
const wins = (a) => a.filter((m) => m.points == 3).length,
  points = (a) => sum(a, "points"),
  stats = (a) => [
    points(a),
    (100 * wins(a)) / a.length,
    sum(a, "gf"),
    sum(a, "ga"),
  ],
  letter = (m) => ["L", "D", "", "W"][m.points],
  seasonGames = () => byYear(year, venue);
function banner(a, b) {
  let diff = stats(b),
    cards = stats(a)
      .map(
        (x, i) =>
          "<div><small>" +
          ["Points", "Win rate", "Goals for", "Conceded"][i] +
          "</small><strong>" +
          (i == 1 ? x.toFixed(1) + "%" : x.toLocaleString("en-US")) +
          '</strong><span class="delta ' +
          (x == diff[i] ? "" : x > diff[i] != (i == 3) ? "good" : "bad") +
          '">' +
          (year
            ? delta(+(x - diff[i]).toFixed(1)) + (i == 1 ? " pp" : "")
            : "") +
          "</span></div>",
      )
      .join("");
  return (
    '<div class="bill"><div class="stripes"></div><div class="ghost">10</div><div class="leo"></div><div class="brandline">FC BARCELONA　 /　 ' +
    (year ? season(year) : "2015–2026") +
    '</div><h1>BARÇA INTELLIGENCE <em>X</em></h1><div class="record">' +
    a.length +
    " matches <i></i> " +
    wins(a) +
    " won <i></i> " +
    a.filter((m) => m.points == 1).length +
    " drawn <i></i> " +
    a.filter((m) => !m.points).length +
    ' lost</div><div class="score">' +
    cards +
    "</div></div>"
  );
}
function splitCard() {
  let h = byYear(year, "Home"),
    w = byYear(year, "Away"),
    hh = points(h) - points(byYear(ref, "Home")),
    ww = points(w) - points(byYear(ref, "Away"));
  return (
    '<article class="split"><div class="panelhead"><h2>Home vs away</h2><small>Both venues</small></div>' +
    [h, w]
      .map(
        (g, i) =>
          '<div class="ppg"><div><b>' +
          (i ? "Away" : "Home") +
          "</b><span>" +
          points(g) +
          " / " +
          3 * g.length +
          " pts</span><em>" +
          (points(g) / g.length).toFixed(2) +
          ' PPG</em></div><div class="track"><i style="width:' +
          (100 * points(g)) / (3 * g.length) +
          '%"></i></div></div>',
      )
      .join("") +
    '<div class="note">' +
    (year
      ? "<b>" +
        delta(hh + ww) +
        " pts</b> vs " +
        season(ref) +
        "　 ·　 Home " +
        delta(hh) +
        "　 Away " +
        delta(ww)
      : "Barça averaged " +
        ((points(h) - points(w)) / h.length).toFixed(2) +
        " more points per game at home.") +
    "</div></article>"
  );
}
function trend(a, b) {
  let all = !year,
    reduce = (g) =>
      all
        ? years.map((y) => sum(byYear(y, venue), measure))
        : g.map((_, i) => sum(g.slice(0, i + 1), measure)),
    u = reduce(a),
    v = all ? [] : reduce(b),
    mobile = innerWidth < 600,
    W = mobile ? 340 : 690,
    H = 205,
    x = (i) => 31 + (i * (W - 65)) / (u.length - 1),
    top = Math.max(4, Math.ceil(Math.max(...u, ...v) / 4) * 4),
    Y = (n) => H - 27 - (n * (H - 45)) / top;
  let axis = "",
    lines = "";
  for (let i = 0; i < 5; i++) {
    let y = Y((i * top) / 4);
    axis +=
      '<path d="M29 ' +
      y +
      "H" +
      (W - 27) +
      '" stroke="#31405c" stroke-dasharray="3 4"/><text x="20" y="' +
      (y + 4) +
      '" text-anchor="end">' +
      (i * top) / 4 +
      "</text>";
  }
  u.forEach((n, i) => {
    if (
      !i ||
      i == u.length - 1 ||
      (all
        ? i % (mobile ? 2 : 1) == 0
        : (i + 1) % (mobile ? 8 : 5) == 0 && i < u.length - 3)
    )
      axis +=
        '<text text-anchor="middle" x="' +
        x(i) +
        '" y="199">' +
        (all ? season(years[i]).slice(2) : i + 1) +
        "</text>";
  });
  [v, u].forEach((g, j) => {
    if (!g.length) return;
    let color = j ? "#ffcf53" : "#65aaff",
      pts = g.map((n, i) => x(i) + "," + Y(n)).join(" ");
    lines +=
      (j
        ? '<polygon points="31,178 ' +
          pts +
          " " +
          (W - 34) +
          ',178" fill="url(#fade)"/>'
        : "") +
      '<polyline points="' +
      pts +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="3" stroke-linejoin="round" ' +
      (j ? "" : 'stroke-dasharray="6 3"') +
      "/>" +
      g
        .map(
          (n, i) =>
            '<circle cx="' +
            x(i) +
            '" cy="' +
            Y(n) +
            '" r="' +
            (i == g.length - 1 ? 5 : 2.3) +
            '" fill="' +
            color +
            '"/>',
        )
        .join("");
  });
  return (
    '<article class="race"><div class="panelhead"><h2>' +
    (all ? "Season totals" : "Season race") +
    '</h2><div class="toggle">' +
    ["points", "gf", "ga"]
      .map(
        (k, i) =>
          '<button class="' +
          (k === measure ? "active" : "") +
          '" onclick="measure=\'' +
          k +
          "';draw()\">" +
          ["Points", "Goals", "Against"][i] +
          "</button>",
      )
      .join("") +
    '</div></div><div class="legend2"><b>●　' +
    formatYear(year) +
    "</b>" +
    (all ? "" : "<span>●　" + season(ref) + "</span>") +
    '<small id="diff"></small></div><div class="raceplot"><svg viewBox="0 0 ' +
    W +
    " " +
    H +
    '" fill="#a8bbd5" font-size="' +
    (mobile ? 10 : 12) +
    '"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#ffca43" stop-opacity=".33"/><stop offset="1" stop-color="#ffca43" stop-opacity="0"/></linearGradient></defs>' +
    axis +
    lines +
    '<line id="cursor" y1="8" y2="180" stroke="#ffffff90" stroke-dasharray="3 3"/></svg></div><input aria-label="Inspect ' +
    (all ? "season" : "game") +
    '" type="range" id="game" min="0" max="' +
    (u.length - 1) +
    '" value="' +
    (matchIndex < 0 ? u.length - 1 : matchIndex) +
    '"><div id="readout"></div></article>'
  );
}
function wire() {
  let el = $("#game"),
    a = seasonGames(),
    b = byYear(ref, venue),
    width = innerWidth < 600 ? 340 : 690;
  function inspect() {
    let i = +el.value;
    matchIndex = i;
    let n = sum(year ? a.slice(0, i + 1) : byYear(years[i], venue), measure),
      k = sum(b.slice(0, i + 1), measure);
    $("#cursor").setAttribute("x1", 31 + (i * (width - 65)) / el.max);
    $("#cursor").setAttribute("x2", $("#cursor").getAttribute("x1"));
    $("#diff").textContent = year ? "Gap   " + delta(n - k) : season(years[i]);
    $("#readout").innerHTML =
      (year
        ? "After game " +
          (i + 1) +
          "　 ·　 <b>" +
          n +
          "</b> vs <b>" +
          k +
          "</b>"
        : "<b>" + n + "</b> in " + season(years[i])) +
      '<button onclick="' +
      (year
        ? "details(" + a[i].match_id + ")"
        : "year=years[" + i + "];ref=year==2015?2016:year-1;reset();show()") +
      '">' +
      (year
        ? a[i].opponent + " " + a[i].gf + "–" + a[i].ga
        : "Compare season") +
      " ↗</button>";
  }
  el.oninput = inspect;
  inspect();
  $(".raceplot").onpointermove = $(".raceplot").onclick = (e) => {
    let r = $(".raceplot").getBoundingClientRect();
    el.value = Math.round(
      ((((e.clientX - r.left) / r.width) * width - 31) / (width - 65)) * el.max,
    );
    inspect();
  };
}
function form(a) {
  let list = a.slice(-38),
    l = a.filter((x) => !x.points).length;
  return (
    '<article class="form"><div class="panelhead"><h2>Match form</h2><small>' +
    (year ? "Game order" : "Latest " + list.length) +
    '</small></div><div class="tiles">' +
    list
      .map(
        (m) =>
          '<button class="' +
          letter(m) +
          '" title="' +
          m.played +
          " · " +
          m.opponent +
          " " +
          m.gf +
          "–" +
          m.ga +
          '" aria-label="' +
          m.played +
          " " +
          m.opponent +
          '" onclick="details(' +
          m.match_id +
          ')">' +
          letter(m) +
          "</button>",
      )
      .join("") +
    '</div><div class="formkey"><b>' +
    wins(a) +
    " wins</b><b>" +
    (a.length - l - wins(a)) +
    " draws</b><b>" +
    l +
    ' losses</b></div><p class="caption">Select a result for the score and pre-match ratings.</p><button class="launch" onclick="go(4)">' +
    icon(4) +
    " Explore forecasts <span>→</span></button></article>"
  );
}
function details(id) {
  let m = B.find((x) => x.match_id == id),
    dlg = $("#details");
  dlg.innerHTML =
    '<button style="float:right" onclick="this.parentNode.close()">×</button><small>' +
    m.played +
    "　 ·　 " +
    (m.venue ? "Home" : "Away") +
    '</small><h2 style="margin:20px 0">Barça <em>' +
    m.gf +
    " – " +
    m.ga +
    "</em> " +
    m.opponent +
    "</h2><p>Pre-match Elo</p>" +
    bar("Barcelona", Math.round(m.elo), m.elo / 22, "#56aaff") +
    bar(m.opponent, Math.round(m.opp_elo), m.opp_elo / 22, "#ee3969") +
    '<button id="h2h">Compare all meetings →</button>';
  $("#h2h").onclick = () => {
    dlg.close();
    chosen = m.opponent;
    go(2);
  };
  dlg.showModal();
}
let chosen = "Real Madrid";
function filtered() {
  return seasonGames()
    .filter(
      (m) =>
        m.opponent.toLowerCase().includes(q.toLowerCase()) &&
        (result == "All results" || letter(m) == result[0]),
    )
    .reverse();
}
function listGames() {
  let data = filtered();
  $("#rows").innerHTML = data.length
    ? table(
        ["Date", "Opponent", "Venue", "Score", "Result"],
        data
          .slice(0, limit)
          .map((m) => [
            m.played,
            '<button class="op" onclick="details(' +
              m.match_id +
              ')">' +
              m.opponent +
              " ↗</button>",
            m.venue ? "Home" : "Away",
            m.gf + " – " + m.ga,
            letter(m),
          ]),
      )
    : "<p>No matches found. Try a different team or result.</p>";
  $("#more").hidden = data.length <= limit;
  $("#csv").disabled = !data.length;
  $("#csv").textContent = "Export " + data.length + " rows ↓";
}
function csv() {
  let data = filtered();
  if (!data.length) return;
  let keys = Object.keys(data[0]),
    link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      [
        [
          keys.join(","),
          ...data.map((m) => keys.map((k) => JSON.stringify(m[k])).join(",")),
        ].join("\n"),
      ],
      { type: "text/csv" },
    ),
  );
  link.download = "barca-selection.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
function draw() {
  if (page == 7) {
    arena();
    return;
  }
  if (page) {
    $("#out").innerHTML =
      page == 6
        ? tech()
        : views(page, $("#opponent")?.value) +
          (page == 4 ? matrix() : page == 5 ? audit() : "");
    if (page == 4) fixtureX();
    if (page == 5) $("#out").insertAdjacentHTML("afterbegin", modelPanel());
    return;
  }
  let a = seasonGames(),
    b = byYear(ref, venue);
  $("#out").innerHTML =
    '<div class="layout">' +
    banner(a, b) +
    splitCard() +
    trend(a, b) +
    form(a) +
    '</div><article class="sub"><div class="panelhead"><h2>Match explorer</h2><div class="choices"><input id="search" type="search" placeholder="Find opponent" aria-label="Find opponent" oninput="q=this.value;limit=8;listGames()"><select aria-label="Result" onchange="result=this.value;limit=8;listGames()">' +
    opts(["All results", "Win", "Draw", "Loss"], result) +
    '</select><button id="csv" onclick="csv()"></button></div></div><div id="rows"></div><button id="more" onclick="limit+=12;listGames()">Load more</button></article>';
  $("#search").value = q;
  wire();
  listGames();
}
function matrix() {
  let sim = S.find(
    (r) => r.opponent == $("#opponent").value && r.venue == $("#venue").value,
  );
  let [gf, ga] = sim.goals,
    pois = (k, m) => (Math.exp(-m) * Math.pow(m, k)) / [1, 1, 2, 6, 24, 120][k];
  let body =
      '<div class="heat"><b>FCB ↓</b>' +
      Array.from({ length: 6 }, (_, i) => "<b>" + i + "</b>").join(""),
    total = 0,
    wdl = [0, 0, 0];
  for (let i = 0; i < 6; i++) {
    body += "<b>" + i + "</b>";
    for (let j = 0; j < 6; j++) {
      let p = pois(i, gf) * pois(j, ga);
      total += p;
      wdl[i > j ? 0 : i == j ? 1 : 2] += p;
      body +=
        '<button aria-label="Barça ' +
        i +
        ", opponent " +
        j +
        '" style="background:rgba(' +
        (i > j ? "36,101,255" : i == j ? "181,128,24" : "203,27,82") +
        "," +
        Math.min(1, 0.11 + 6 * p) +
        ")\" onclick=\"document.getElementById('outcome').innerText='Barça " +
        i +
        " – " +
        j +
        " " +
        sim.opponent +
        " · " +
        pct(p) +
        "'\">" +
        pct(p) +
        "</button>";
    }
  }
  let other = S.find((r) => r.opponent == sim.opponent && r.venue != sim.venue);
  return (
    '<div class="grid"><article><h2>Score probability map</h2><p>Poisson model · Barça goals down, opponent goals across.</p>' +
    body +
    '</div><p id="outcome">Select any score. The grid covers ' +
    pct(total) +
    " of outcomes.</p></article><article><h2>What changes with venue?</h2><p>Random Forest · Barça win probability</p>" +
    [sim, other]
      .map((r) =>
        bar(
          r.venue,
          pct(r.probabilities[0]),
          100 * r.probabilities[0],
          r.venue == "Home" ? "#478bff" : "#f53978",
        ),
      )
      .join("") +
    "<p>Same opponent, hypothetical fixtures. The difference includes venue-specific form and other model inputs.</p><button onclick=\"document.getElementById('venue').value='" +
    other.venue +
    "';draw()\">Switch to " +
    other.venue +
    " →</button></article></div>"
  );
}
function audit() {
  let split = $("#split").value;
  return (
    '<article class="sub"><h2>Which outcomes get missed?</h2><p>Recall by outcome · percentage of actual results the classifier identified correctly.</p>' +
    table(
      ["Model", "Home win", "Draw", "Away win"],
      M.filter((m) => m.split == split).map((m) => {
        let c = C[m.model + " " + split];
        return [
          m.model,
          ...c.map((r, i) => {
            let p = r[i] / r.reduce((a, b) => a + b);
            return (
              '<span style="display:block;padding:7px;background:rgba(46,116,255,' +
              p +
              ')">' +
              pct(p) +
              "</span>"
            );
          }),
        ];
      }),
    ) +
    "</article>"
  );
}
