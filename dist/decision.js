const queryX = new URLSearchParams(location.search),
  de = queryX.get("lang") === "de",
  L = (a, b) => (de ? b : a);
document.documentElement.lang = L("en", "de");
document.body.classList.toggle("dark", queryX.get("theme") !== "light");
function saveX(values) {
  let u = new URL(location.href);
  for (let [k, v] of Object.entries(values)) u.searchParams.set(k, v);
  if (location.protocol === "file:") {
    for (let [k, v] of u.searchParams) queryX.set(k, v);
  } else historyX(u);
}
function historyX(u) {
  window.history.replaceState(null, "", u);
}
$("#language").textContent = L("DE", "EN");
$("#language").onclick = () => {
  let u = new URL(location.href);
  u.searchParams.set("lang", L("de", "en"));
  location.href = u;
};
$("#theme").onclick = () =>
  saveX({ theme: document.body.classList.toggle("dark") ? "dark" : "light" });
slugs.push(
  "executive",
  "simulation",
  "finance",
  "benchmark",
  "decision",
  "scouting",
  "health",
);
const navX = [
  [
    L("Performance", "Leistung"),
    [
      [8, L("Overview", "Überblick")],
      [7, L("Match centre", "Spielanalyse")],
      [0, L("Season race", "Saisonverlauf")],
      [1, L("Season totals", "Saisonbilanz")],
      [2, L("Rivals", "Gegner")],
    ],
  ],
  [
    L("Forecasting", "Prognose"),
    [
      [5, L("Prediction lab", "Modellvergleich")],
      [4, L("Fixture archive", "Prognosearchiv")],
      [9, L("Season simulator", "Saisonsimulation")],
    ],
  ],
  [
    L("Management", "Management"),
    [
      [10, L("Finance", "Finanzen")],
      [11, "Barça vs Bayern"],
      [12, L("Decision lab", "Szenarien")],
      [13, "Scouting"],
    ],
  ],
  [
    L("Evidence", "Nachweise"),
    [
      [14, L("Data & model health", "Datenqualität")],
      [6, L("Data room", "Datenraum")],
    ],
  ],
];
$("nav").innerHTML = navX
  .map(
    ([g, rows]) =>
      "<small>" +
      g.toUpperCase() +
      "</small>" +
      rows
        .map(
          ([i, t]) =>
            '<button data-page="' +
            i +
            '" onclick="go(' +
            i +
            ')">' +
            t +
            "</button>",
        )
        .join(""),
  )
  .join("");
const titleX = (i) => navX.flatMap((x) => x[1]).find((x) => x[0] === i)[1];
const fixed = (v, n = 2) => v.toFixed(n),
  box = (t, s) => '<section class="xbox"><h2>' + t + "</h2>" + s + "</section>",
  cardsX = (rows) =>
    '<div class="xcards">' +
    rows
      .map(
        ([a, b, c]) =>
          '<div class="xcard"><small>' +
          a +
          "</small><strong>" +
          b +
          "</strong><p>" +
          c +
          "</p></div>",
      )
      .join("") +
    "</div>",
  duo = (a, b) => '<div class="xgrid">' + a + b + "</div>",
  noteX = (s) => '<p class="xnote">' + s + "</p>",
  pickX = (id, label, values, v) =>
    "<label>" +
    label +
    '<select id="' +
    id +
    '">' +
    values
      .map(
        ([k, s]) =>
          '<option value="' +
          k +
          '" ' +
          (v == k ? "selected" : "") +
          ">" +
          s +
          "</option>",
      )
      .join("") +
    "</select></label>",
  inputX = (id, label, v, min, max) =>
    "<label>" +
    label +
    '<input required type="number" id="' +
    id +
    '" value="' +
    v +
    '" min="' +
    min +
    '" max="' +
    max +
    '"></label>',
  controlX = (s) => '<div class="xcontrols">' + s + "</div>",
  rail = (k, v, n, alt = false) =>
    '<div class="xline"><span>' +
    k +
    "</span><b>" +
    v +
    '</b></div><div class="xrail ' +
    (alt ? "alt" : "") +
    '"><i style="width:' +
    Math.min(100, Math.max(0, n)) +
    '%"></i></div>',
  linksX = (ids) =>
    '<div class="xlinks">' +
    ids
      .map((i) => '<a href="#' + slugs[i] + '">' + titleX(i) + " ↗</a>")
      .join("") +
    "</div>",
  rawX = (k, f) =>
    (location.protocol === "file:"
      ? queryX
      : new URLSearchParams(location.search)
    ).get(k) ?? f,
  numX = (k, f, lo, hi) => {
    let n = +rawX(k, f);
    return Number.isInteger(n) && n >= lo && n <= hi ? n : f;
  },
  barcaX = teamsX.indexOf("FC Barcelona"),
  rivalsX = teamsX.map((v, i) => [i, v]).filter((x) => x[0] !== barcaX),
  dateX = Object.keys(snapshots),
  currentX = () => (dateX.includes(rawX("asof")) ? rawX("asof") : dateX[1]);
let simWorker;
function renderX() {
  if (simWorker) simWorker.terminate();
  $("#filters").innerHTML = "";
  $("#out").innerHTML =
    '<header class="xhead"><div><small>FC Barcelona　 /　 ' +
    (page === 8 ? "La Liga" : L("Research edition", "Analyseversion")) +
    "</small><h1>" +
    titleX(page) +
    '</h1></div><div id="actions"></div></header><div id="canvasX"></div>';
  ({
    8: overviewX,
    9: simulationX,
    10: financeX,
    11: benchmarkX,
    12: simulationX,
    13: scoutX,
    14: healthX,
  })[page]();
}
function overviewX() {
  let y = numX("season", 2025, 2015, 2025),
    v = ["Home", "Away"].includes(rawX("venue")) ? rawX("venue") : "All venues";
  const get = (s, where = v) => byYear(s, where),
    a = get(y),
    b = get(y - 1),
    ppg = (g) => points(g) / g.length;
  $("#actions").innerHTML = controlX(
    pickX(
      "yr",
      L("Season", "Saison"),
      years
        .slice()
        .reverse()
        .map((i) => [i, season(i)]),
      y,
    ) +
      pickX(
        "vn",
        L("Venue", "Spielort"),
        [
          ["All venues", L("All venues", "Alle Spiele")],
          ["Home", L("Home", "Heim")],
          ["Away", L("Away", "Auswärts")],
        ],
        v,
      ) +
      '<button id="clearX">' +
      L("Reset", "Zurücksetzen") +
      "</button>",
  );
  $("#actions").onchange = () => {
    saveX({ season: $("#yr").value, venue: $("#vn").value });
    overviewX();
  };
  $("#clearX").onclick = () => {
    saveX({ season: 2025, venue: "All venues" });
    overviewX();
  };
  let gap = (g, k) => sum(g, k) - sum(b, k),
    cs = a.filter((m) => !m.ga).length;
  const r = Array.from(new Set(a.map((m) => m.opponent)))
    .map((t) => [t, a.filter((m) => m.opponent === t)])
    .sort((a, b) => ppg(a[1]) - ppg(b[1]));
  const last = a.slice(-5),
    losses = a.filter((m) => !m.points).length;
  $("#canvasX").innerHTML =
    cardsX([
      [
        L("League points", "Ligapunkte"),
        points(a),
        b.length ? delta(gap(a, "points")) + " vs " + season(y - 1) : season(y),
      ],
      [
        L("Win rate", "Siegquote"),
        pct(wins(a) / a.length),
        [wins(a), a.length - wins(a) - losses, losses].join(" / ") +
          " · " +
          L("W D L", "S U N"),
      ],
      [
        L("Goal difference", "Tordifferenz"),
        delta(sum(a, "gf") - sum(a, "ga")),
        sum(a, "gf") +
          " : " +
          sum(a, "ga") +
          " · " +
          a.length +
          " " +
          L("matches", "Spiele"),
      ],
      [
        L("Points per game", "Punkte pro Spiel"),
        fixed(ppg(a)),
        pct(cs / a.length) + " " + L("clean sheets", "zu null"),
      ],
    ]) +
    duo(
      box(
        L("Points by season", "Punkte nach Saison"),
        noteX(
          L(
            "Select a bar to inspect a season",
            "Balken für eine Saison auswählen",
          ) +
            " · " +
            (v === "All venues" ? 114 : 57) +
            " max",
        ) +
          '<div class="xplot">' +
          years
            .map((s) => {
              let n = points(get(s));
              return (
                '<button class="' +
                (s === y ? "sel" : "") +
                '" onclick="saveX({season:' +
                s +
                '});overviewX()" title="' +
                season(s) +
                " · " +
                n +
                '">' +
                n +
                '<i style="height:' +
                (n / (v === "All venues" ? 114 : 57)) * 78 +
                '%"></i>' +
                season(s).slice(2) +
                "</button>"
              );
            })
            .join("") +
          "</div>",
      ),
      box(
        L("Home and away", "Heim und auswärts"),
        ["Home", "Away"]
          .map((k, i) => {
            let g = get(y, k);
            return rail(
              i ? L("Away", "Auswärts") : L("Home", "Heim"),
              points(g) + " / 57　 ·　" + fixed(ppg(g)) + " PPG",
              (100 * ppg(g)) / 3,
              i,
            );
          })
          .join("") +
          noteX(
            b.length
              ? L(
                  "Change in points across both venues",
                  "Punkteveränderung an beiden Spielorten",
                ) +
                  " · " +
                  ["Home", "Away"]
                    .map(
                      (k, i) =>
                        L(k, i ? "Auswärts" : "Heim") +
                        " " +
                        delta(points(get(y, k)) - points(get(y - 1, k))),
                    )
                    .join(" / ")
              : "—",
          ) +
          linksX([0, 9]),
      ),
    ) +
    duo(
      box(
        L("Last five fixtures", "Letzte fünf Spiele"),
        table(
          [
            L("Date", "Datum"),
            L("Opponent", "Gegner"),
            L("Score", "Ergebnis"),
            L("Points", "Punkte"),
          ],
          last
            .slice()
            .reverse()
            .map((m) => [
              m.played,
              '<button class="op" onclick="details(' +
                m.match_id +
                ')">' +
                m.opponent +
                " ↗</button>",
              m.gf + " – " + m.ga,
              m.points,
            ]),
        ),
      ),
      box(
        L("Analyst briefing", "Analysebericht"),
        "<details open><summary>" +
          L("What changed?", "Was hat sich verändert?") +
          "</summary>" +
          noteX(
            b.length
              ? L("Goals scored ", "Erzielte Tore ") +
                  delta(gap(a, "gf")) +
                  L(" · conceded ", " · Gegentore ") +
                  delta(gap(a, "ga")) +
                  " · " +
                  L(
                    "same venue filter. Descriptive only.",
                    "gleicher Ortsfilter. Keine Kausalaussage.",
                  )
              : "—",
          ) +
          "</details><details><summary>" +
          L("Toughest opponents by PPG", "Schwierigste Gegner nach PPG") +
          "</summary>" +
          noteX(
            r
              .filter((t) => ppg(t[1]) === ppg(r[0][1]))
              .map(
                ([t, g]) => t + " · " + fixed(ppg(g)) + " (" + g.length + ")",
              )
              .join("<br>"),
          ) +
          "</details>" +
          noteX(
            L(
              "Review dropped points before attributing a tactical cause.",
              "Punktverluste vor einer taktischen Bewertung prüfen.",
            ),
          ),
      ),
    ) +
    noteX(
      L(
        "Snapshot through 24 May 2026 · OpenFootball · no full-season xG",
        "Datenstand 24. Mai 2026 · OpenFootball · keine vollständigen xG",
      ),
    ) +
    controlX(
      '<button id="csvx">CSV ↓</button><button onclick="window.print()">PDF</button><a href="management.xlsx">Excel ↓</a>',
    );
  $("#csvx").onclick = () => {
    let old = [year, venue, q, result];
    year = y;
    venue = v;
    q = "";
    result = "All results";
    csv();
    [year, venue, q, result] = old;
  };
  year = y;
  venue = v;
  ref = y === 2015 ? 2016 : y - 1;
  reset();
}
function modelPanel() {
  let m = study.models[study.best],
    r = m.test,
    p = study.policy;
  return (
    box(
      L(
        "Validation winner · Dixon–Coles adjustment",
        "Validierungssieger · Dixon–Coles-Korrektur",
      ),
      noteX(
        L(
          "Rolling validation 2022–24 · reused test 2024–26 · 760 matches each. The league model uses pre-match Elo differences and rolling attacking, defensive and points rates in two scoring regressions.",
          "Rollierende Validierung 2022–24 · erneut genutzter Test 2024–26 · je 760 Spiele. Zwei Torregressionen nutzen Elo-Differenz, Tore, Gegentore und Punkte vor dem Spiel.",
        ),
      ) +
        table(
          [
            L("Decision", "Entscheidung"),
            L("Accuracy", "Trefferquote"),
            "Macro F1",
            L("Draw recall", "Recall Remis"),
            L("Draw precision", "Präzision Remis"),
          ],
          [r, p].map((v, i) => [
            i ? "× " + study.boost + " " + L("draw", "Remis") : "Argmax",
            pct(v.accuracy),
            fixed(v["macro avg"]["f1-score"], 3),
            pct(v[1].recall),
            pct(v[1].precision),
          ]),
        ) +
        noteX(
          L(
            "The draw multiplier changes the pick only. It adds false positives. The archive below uses different models.",
            "Der Remisfaktor ändert nur die Auswahl und erhöht Fehlalarme. Im Archiv unten stehen andere Modelle.",
          ),
        ) +
        "<details><summary>" +
        L("Compare rebuilt models", "Neue Modelle vergleichen") +
        "</summary>" +
        table(
          [L("Model", "Modell"), "Val loss", "Test loss", "Brier", "T"],
          Object.entries(study.models)
            .sort((a, b) => a[1].validation.loss - b[1].validation.loss)
            .map(([k, v]) => [
              k,
              fixed(v.validation.loss, 4),
              fixed(v.test.loss, 4),
              fixed(v.test.brier, 3),
              v.t,
            ]),
        ) +
        "</details>" +
        "<details><summary>" +
        L("Draw calibration · test", "Kalibrierung Remis · Test") +
        "</summary>" +
        table(
          ["N", L("Forecast", "Prognose"), L("Observed", "Beobachtet")],
          r.bins.map(([n, f, o]) => [n, pct(f), pct(o)]),
        ) +
        "</details>" +
        linksX([14, 9]),
    ) +
    '<h2 style="margin:26px 0 0">' +
    L("Original benchmark · v1", "Ursprüngliche Ergebnisse · v1") +
    "</h2>"
  );
}
function simulationX() {
  let date = currentX(),
    rows = snapshots[date],
    future = rows
      .map((r, i) => [i, r])
      .filter(([i, r]) => r[2] === null && r.slice(0, 2).includes(barcaX)),
    scenario = page === 12;
  let configs = [
    [100, 100, 100],
    [110, 100, 105],
    [90, 100, 95],
  ];
  const app = $("#canvasX");
  app.innerHTML =
    box(
      L("2025/26 · historical replay", "2025/26 · historische Simulation"),
      noteX(
        L(
          "Only results through the chosen date enter the table. Remaining fixtures use independent Poisson goals with frozen pre-cutoff team form. The schedule is known retrospectively.",
          "Nur Ergebnisse bis zum Stichtag zählen. Für offene Spiele gelten unabhängige Poisson-Tore mit eingefrorener Form. Der Spielplan ist rückblickend bekannt.",
        ),
      ) +
        '<form id="simform">' +
        controlX(
          pickX(
            "asof",
            L("As of · inclusive", "Stichtag einschließlich"),
            dateX.map((x) => [x, x]),
            date,
          ) +
            pickX(
              "rival",
              L("Rival", "Gegner"),
              rivalsX,
              numX("rival", teamsX.indexOf("Real Madrid"), 0, 19),
            ) +
            inputX("seed", "Seed", numX("seed", 17, 1, 999999), 1, 999999) +
            inputX(
              "target",
              L("Points target", "Punkteziel"),
              numX("target", 90, 0, 114),
              0,
              114,
            ),
        ) +
        (future.length
          ? "<br>" +
            controlX(
              inputX(
                "strength",
                L("Barça scoring %", "Barça-Torrate %"),
                numX("strength", 100, 60, 140),
                60,
                140,
              ) +
                inputX(
                  "home",
                  L("Home scoring %", "Heimtorrate %"),
                  numX("home", 100, 60, 140),
                  60,
                  140,
                ) +
                inputX(
                  "pace",
                  L("All scoring %", "Alle Torraten %"),
                  numX("pace", 100, 60, 140),
                  60,
                  140,
                ) +
                pickX(
                  "fixture",
                  L("Fixture", "Spiel"),
                  future.map(([i, [h, a]]) => [
                    i,
                    teamsX[h] + " – " + teamsX[a],
                  ]),
                  numX("fixture", -1, 0, 379),
                ) +
                pickX(
                  "force",
                  L("Home : away", "Heim : Gast"),
                  [
                    [0, L("Simulate", "Simulieren")],
                    [1, "1 : 0"],
                    [2, "1 : 1"],
                    [3, "0 : 1"],
                  ],
                  numX("force", 0, 0, 3),
                ),
            )
          : "") +
        "<br>" +
        controlX(
          "<button>" +
            L("Run 10,000 seasons", "10.000 Saisons starten") +
            "</button>" +
            (future.length
              ? configs
                  .map(
                    (v, i) =>
                      '<button type="button" data-preset="' +
                      i +
                      '">' +
                      [
                        L("Base", "Basis"),
                        L("Optimistic", "Optimistisch"),
                        L("Conservative", "Konservativ"),
                      ][i] +
                      "</button>",
                  )
                  .join("")
              : ""),
        ) +
        "</form>",
    ) +
    '<div id="results" aria-live="polite"></div>' +
    noteX(
      L(
        "Rate factors multiply. Scores follow home–away order. Points, head-to-head, goal difference and goals scored follow RFEF Art. 29. Seeded lots substitute for unavailable fair-play data. Percentiles describe simulations, not guaranteed limits.",
        "Faktoren werden multipliziert. Ergebnisse in Heim–Gast-Reihenfolge. Punkte, direkter Vergleich, Tordifferenz und Tore gemäß RFEF Art. 29. Bei fehlenden Fairplay-Daten entscheidet das Los. Perzentile sind keine Garantien.",
      ),
    ) +
    linksX([5, 10]);
  const val = (id) => +($("#" + id)?.value ?? 100);
  $("#asof").onchange = () => {
    saveX({ asof: $("#asof").value, force: 0, fixture: -1 });
    simulationX();
  };
  function run(e) {
    e?.preventDefault();
    if (simWorker) simWorker.terminate();
    let o = {
      rows,
      barca: barcaX,
      rival: val("rival"),
      seed: val("seed"),
      strength: val("strength") / 100,
      home: val("home") / 100,
      pace: val("pace") / 100,
      target: val("target"),
      override: future.length ? val("fixture") : -1,
      score: [null, [1, 0], [1, 1], [0, 1]][val("force")],
    };
    saveX(
      Object.fromEntries(
        [...$("#simform").querySelectorAll("select,input")].map((e) => [
          e.id,
          e.value,
        ]),
      ),
    );
    $("#results").textContent = L("Calculating…", "Berechnung läuft…");
    function display([b, s]) {
      let hist = s.hist,
        low = hist.findIndex(Boolean),
        high = hist.findLastIndex(Boolean),
        max = Math.max(...hist),
        quant = (q) => {
          let n = 0;
          return hist.findIndex((c) => (n += c) >= q * 10000);
        };
      let count = rows.filter((r) => r[2] === null).length;
      $("#results").innerHTML =
        cardsX([
          [
            L("Final points", "Endpunkte"),
            fixed(s.points, 1),
            "P05 – P95　" + quant(0.05) + " – " + quant(0.95),
          ],
          [L("Title", "Meister"), pct(s.title), "Top 4 · " + pct(s.top)],
          [
            L("Mean rank", "Mittlerer Rang"),
            fixed(s.position),
            pct(s.above) + " " + L("above ", "vor ") + teamsX[o.rival],
          ],
          [
            "≥ " + o.target,
            pct(s.hit),
            count + " " + L("open fixtures", "offene Spiele"),
          ],
        ]) +
        duo(
          box(
            L("Final points · frequency", "Endpunkte · Häufigkeit"),
            '<div class="xplot">' +
              hist
                .slice(low, high + 1)
                .map(
                  (n, i) =>
                    '<span title="' +
                    (low + i) +
                    " · " +
                    n +
                    '"><i style="height:' +
                    (90 * n) / max +
                    '%"></i></span>',
                )
                .join("") +
              '</div><div class="xline"><b>' +
              low +
              "</b><span>" +
              L("Observed range", "Simulierte Spanne") +
              "</span><b>" +
              high +
              "</b></div>" +
              noteX(
                L("Fair-play substitutions", "Losentscheide") + " · " + s.lots,
              ),
          ),
          box(
            L("Sensitivity to assumptions", "Sensitivitätsanalyse"),
            table(
              ["", L("Base", "Basis"), L("Scenario", "Szenario")],
              [
                [L("Points", "Punkte"), fixed(b.points), fixed(s.points)],
                [L("Title", "Titel"), pct(b.title), pct(s.title)],
                ["Top 4", pct(b.top), pct(s.top)],
                ...(future.length
                  ? [[L("Fixture win", "Spielsieg"), pct(b.win), pct(s.win)]]
                  : []),
              ],
            ) +
              noteX(
                "Δ " +
                  fixed(s.points - b.points) +
                  " " +
                  L("points · same seed", "Punkte · gleicher Seed"),
              ) +
              [80, 90, 100]
                .map((x) =>
                  rail(
                    "≥ " + x,
                    pct(hist.slice(x).reduce((a, b) => a + b, 0) / 10000),
                    hist.slice(x).reduce((a, b) => a + b, 0) / 100,
                  ),
                )
                .join(""),
          ),
        ) +
        (future.length
          ? box(
              L(
                "Remaining difficulty · baseline scoring rates",
                "Restprogramm · Basistorerwartung",
              ),
              "<details><summary>" +
                future.length +
                " " +
                L("Barça fixtures", "Barça-Spiele") +
                "</summary>" +
                table(
                  [L("Home", "Heim"), L("Away", "Gast"), "λ H", "λ A"],
                  future.map(([i, [h, a, x, y, m, n]]) => [
                    teamsX[h],
                    teamsX[a],
                    fixed(m),
                    fixed(n),
                  ]),
                ) +
                "</details>",
            )
          : "");
    }
    const src =
      [resolveTie, simulate, compareScenarios].map(String).join("\n") +
      "\nonmessage=e=>postMessage(compareScenarios(e.data))";
    let url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
    try {
      simWorker = new Worker(url);
      simWorker.onmessage = (e) => {
        if ($("#results")) display(e.data);
        simWorker.terminate();
      };
      simWorker.onerror = () => {
        $("#results").textContent = L(
          "Simulation failed. Reload and retry.",
          "Fehler. Neu laden und erneut versuchen.",
        );
      };
      simWorker.postMessage(o);
    } catch {
      display(compareScenarios(o));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  $("#simform").onsubmit = run;
  document.querySelectorAll("[data-preset]").forEach(
    (b) =>
      (b.onclick = () => {
        ["strength", "home", "pace"].forEach(
          (id, i) => ($("#" + id).value = configs[b.dataset.preset][i]),
        );
        $("#force").value = 0;
        $("#simform").requestSubmit();
      }),
  );
  run();
  if (scenario) {
    app.insertAdjacentHTML("beforeend", '<div id="fin"></div>');
    budgetX($("#fin"));
  }
}
const barcaSource =
  "https://www.fcbarcelona.com/en/club/news/4377638/fc-barcelona-confirms-its-economic-recovery";
function financeX() {
  $("#canvasX").innerHTML =
    cardsX([
      [L("Ordinary revenue", "Ordentlicher Umsatz"), "€994m", "2024/25"],
      [
        L("Wage ratio", "Lohnquote"),
        "54%",
        L("Ordinary income", "Ordentliche Einnahmen"),
      ],
      [
        L("Ordinary result", "Ordentliches Ergebnis"),
        "+€2m",
        L("Club level", "Gesamtverein"),
      ],
      [
        L("After tax", "Nach Steuern"),
        "−€17m",
        L("Reported result", "Jahresergebnis"),
      ],
    ]) +
    noteX(
      '<a href="' +
        barcaSource +
        '">FC Barcelona ↗</a> · ' +
        L(
          "2025/26 budget €1,075m ordinary revenue. This is a plan, not a realized figure.",
          "Planumsatz 2025/26 von 1.075 Mio. € ist ein Sollwert.",
        ),
    ) +
    '<div id="fin"></div>';
  budgetX($("#fin"));
}
function budgetX(el) {
  const fields = [
    ["budget", L("Transfer budget", "Transferbudget"), 80],
    ["fee", L("Fee", "Ablöse"), 60],
    ["wage", L("New wages / year", "Neue Gehälter / Jahr"), 8],
    ["yearsX", L("Years", "Jahre"), 5],
    ["income", L("Revenue", "Umsatz"), 1000],
    ["costs", L("Existing costs", "Bestandskosten"), 980],
  ];
  el.innerHTML = box(
    L(
      "Budget planning · hypothetical €m",
      "Budgetplanung · hypothetisch in Mio. €",
    ),
    noteX(
      L(
        "Upfront fee and straight-line amortization. Existing costs exclude the new deal. No resale, tax or compliance assumptions.",
        "Sofortige Zahlung und lineare Abschreibung. Bestandskosten ohne Neuzugang. Keine Aussagen zu Weiterverkauf, Steuern oder Compliance.",
      ),
    ) +
      '<form id="budgetForm">' +
      controlX(
        fields
          .map(([id, k, d]) =>
            inputX(
              id,
              k,
              numX(id, d, id === "yearsX" ? 1 : 0, id === "yearsX" ? 10 : 5000),
              id === "yearsX" ? 1 : 0,
              id === "yearsX" ? 10 : 5000,
            ),
          )
          .join("") +
          "<button>" +
          L("Compare", "Vergleichen") +
          "</button>",
      ) +
      '</form><div id="money" aria-live="polite"></div>',
  );
  function update(e) {
    e?.preventDefault();
    let values = Object.fromEntries(
      fields.map(([id]) => [id, +$("#" + id).value]),
    );
    if (e) saveX(values);
    let { budget: b, fee: f, wage: w, yearsX: n, income: r, costs: c } = values,
      be = c + w + f / n;
    $("#money").innerHTML =
      cardsX([
        [L("Fee budget left", "Restbudget"), fixed(b - f, 1), "€m"],
        [
          L("Amortization", "Abschreibung"),
          fixed(f / n, 1),
          "€m / " + L("year", "Jahr"),
        ],
        [L("Break-even sales", "Gewinnschwelle"), fixed(be, 1), "€m"],
        [L("Annual balance", "Jahressaldo"), fixed(r - be, 1), "€m"],
      ]) +
      table(
        [
          L("Scenario", "Szenario"),
          L("Revenue", "Umsatz"),
          L("Costs", "Kosten"),
          L("Balance", "Saldo"),
        ],
        [
          [L("No deal", "Ohne Transfer"), r, c],
          [L("Custom", "Eigene Planung"), r, be],
          ["+5% " + L("sales", "Umsatz"), 1.05 * r, be],
          ["+5% " + L("existing costs", "Bestandskosten"), r, be + 0.05 * c],
        ].map(([k, a, z]) => [k, fixed(a), fixed(z), fixed(a - z)]),
      ) +
      noteX(
        b < f
          ? L(
              "Fee exceeds the budget. Renegotiate before committing.",
              "Ablöse über Budget. Nachverhandeln.",
            )
          : r < be
            ? L(
                "Annual deficit. Review recurring costs.",
                "Jahresfehlbetrag. Laufende Kosten prüfen.",
              )
            : L(
                "Within these limits. Check payment timing and downside sensitivity.",
                "Innerhalb der Annahmen. Zahlungszeitpunkte und Risiken prüfen.",
              ),
      );
  }
  $("#budgetForm").onsubmit = update;
  update();
}
function benchmarkX() {
  let a = byYear(2024);
  $("#canvasX").innerHTML =
    box(
      L("Domestic leagues · 2024/25", "Nationale Ligen · 2024/25"),
      table(
        [
          L("Club", "Verein"),
          L("Played", "Spiele"),
          L("Points", "Punkte"),
          "PPG",
          L("Goals / game", "Tore / Spiel"),
          L("Against / game", "Gegentore / Spiel"),
        ],
        [
          ["Barcelona", a.length, points(a), sum(a, "gf"), sum(a, "ga")],
          ["Bayern", 34, 82, 99, 32],
        ].map(([k, n, p, g, c]) => [
          k,
          n,
          p,
          fixed(p / n),
          fixed(g / n),
          fixed(c / n),
        ]),
      ) +
        rail(
          "Barcelona · PPG",
          fixed(points(a) / 38),
          (100 * points(a)) / 114,
        ) +
        rail("Bayern · PPG", fixed(82 / 34), (100 * 82) / 102, true) +
        noteX(
          L(
            "Per-game rates adjust for schedule length only. Opponents, league strength and accounting scope differ.",
            "Pro Spiel sind nur unterschiedliche Saisonlängen bereinigt. Gegner, Ligastärke und Rechnungslegung unterscheiden sich.",
          ),
        ) +
        '<a href="https://www.bundesliga.com/en/bundesliga/table/2024-2025">Bundesliga ↗</a> · OpenFootball',
    ) +
    box(
      L("Reporting boundaries", "Berichtsgrenzen"),
      noteX(
        '<a href="' +
          barcaSource +
          '">Barça</a> · €994m ' +
          L("ordinary revenue", "ordentlicher Umsatz") +
          ' / <a href="https://fcbayern.com/en/news/2025/11/fc-bayern-with-new-record-turnover-for-2024-25-season">Bayern</a> · €978.3m ' +
          L(
            "total turnover. No efficiency ranking.",
            "Gesamtumsatz. Keine Rangfolge der Wirtschaftlichkeit.",
          ),
      ),
    ) +
    linksX([10, 0]);
}
function healthX() {
  let r = study.models[study.best];
  $("#canvasX").innerHTML =
    cardsX([
      ["La Liga", "4,180", "2015/16 – 2025/26"],
      ["Barcelona", B.length, "11 × 38"],
      [
        L("Shots", "Schüsse"),
        games.flatMap((g) => g.shots).length,
        "11 Clásicos",
      ],
      [
        L("Freeze frames", "Standbilder"),
        games.flatMap((g) => g.shots).filter((x) => x.players.length).length,
        "StatsBomb",
      ],
    ]) +
    box(
      L("Data quality · 24 May 2026", "Datenqualität · 24. Mai 2026"),
      noteX(
        L(
          "Static archive. No missing cells or repeated season–home–away keys. 418 team rows reconciled across SQL, CSV and JavaScript. Original training features and per-match predictions are absent.",
          "Statisches Archiv. Keine fehlenden Werte oder doppelten Paarungen je Saison und Spielort. 418 Spiele in SQL, CSV und JavaScript abgeglichen. Ursprüngliche Modellmerkmale und Einzelprognosen fehlen.",
        ),
      ) +
        table(
          [L("Period", "Zeitraum"), "Log loss"],
          [...r.folds, ...r.annual_loss].map((n, i) => [
            season(2022 + i),
            fixed(n, 4),
          ]),
        ) +
        noteX(
          L(
            "First two seasons are rolling validation. Final two are a reused test. Changes in loss alone do not prove model drift.",
            "Die ersten beiden Saisons dienen der Validierung, die letzten beiden dem erneut verwendeten Test. Veränderungen belegen allein keine Modelldrift.",
          ),
        ) +
        '<a href="evaluation.json">JSON ↓</a> · <a href="backtest.csv">CSV ↓</a> · <a href="review.pdf">PDF ↓</a>',
    ) +
    modelPanel();
}
function scoutX() {
  let players = {};
  for (let g of games)
    for (let t of g.shots) {
      let p = (players[t.name] ??= { n: 0, x: 0, g: 0, m: new Set() });
      p.n++;
      p.x += t.xg;
      p.g += +goal(t);
      p.m.add(g.id);
    }
  let data = Object.entries(players).sort((a, b) => b[1].n - a[1].n);
  $("#canvasX").innerHTML = box(
    L(
      "Shot profiles · 11 selected Clásicos",
      "Schussprofile · 11 ausgewählte Clásicos",
    ),
    noteX(
      L(
        "Exploratory similarity only. Missing minutes, positions and fees preclude per-90, affordability or recruitment claims. Names are the available identifiers.",
        "Explorative Ähnlichkeit. Ohne Einsatzzeit, Positionen und Ablösen sind weder Werte pro 90 Minuten noch Transferempfehlungen möglich. Zuordnung nach Namen.",
      ),
    ) +
      controlX(
        pickX(
          "player",
          L("Reference", "Referenz"),
          data.map(([k], i) => [i, k]),
          0,
        ) +
          inputX("minimum", L("Min. attempts", "Min. Schüsse"), 5, 1, 317) +
          inputX("weight", L("xG weight %", "xG-Gewicht %"), 70, 0, 100),
      ) +
      '<div id="profiles"></div>',
  );
  function compare() {
    let w = +$("#weight").value / 100,
      ref = data[$("#player").value][1],
      rows = data.filter(([k, v]) => v.n >= +$("#minimum").value && v !== ref);
    if (
      !$("#minimum").checkValidity() ||
      !$("#weight").checkValidity() ||
      !rows.length
    ) {
      $("#profiles").textContent = L(
        "Check inputs or lower the minimum.",
        "Eingaben prüfen oder Minimum senken.",
      );
      return;
    }
    const dist = (v) =>
      w * Math.abs(v.x / v.n - ref.x / ref.n) +
      (1 - w) * Math.abs(v.g / v.n - ref.g / ref.n);
    $("#profiles").innerHTML =
      noteX(
        L("Reference", "Referenz") +
          " · " +
          ref.n +
          " / " +
          fixed(ref.x / ref.n, 3) +
          " xG · " +
          pct(ref.g / ref.n) +
          " · " +
          L(
            "Distance = weighted absolute gaps in xG per shot and conversion. Lower is closer.",
            "Distanz = gewichtete absolute Abstände bei xG pro Schuss und Torquote. Kleiner bedeutet ähnlicher.",
          ),
      ) +
      table(
        [
          L("Player", "Spieler"),
          L("Shots", "Schüsse"),
          L("Games*", "Spiele*"),
          "xG / " + L("shot", "Schuss"),
          L("Conversion", "Torquote"),
          L("Distance", "Distanz"),
        ],
        rows
          .sort((a, b) => dist(a[1]) - dist(b[1]))
          .map(([k, v]) => [
            k,
            v.n,
            v.m.size,
            fixed(v.x / v.n, 3),
            pct(v.g / v.n),
            fixed(dist(v), 3),
          ]),
      ) +
      noteX(
        L(
          "* Matches with at least one shot.",
          "* Spiele mit mindestens einem Schuss.",
        ),
      );
  }
  $("#canvasX").oninput = compare;
  compare();
}
function fixtureX() {
  let rival = $("#opponent").value,
    home = $("#venue").value === "Home";
  let gameX = scenariosX.find((g) =>
    home ? g.away === rival : g.home === rival,
  );
  if (!gameX) return;
  let p = home ? gameX.prob : gameX.prob.slice().reverse();
  let labels = [
    L("Elo gap", "Elo-Differenz"),
    ...["H", "A"].flatMap((k) => ["GF", "GA", "PPG"].map((m) => k + " · " + m)),
  ];
  $("#out").insertAdjacentHTML(
    "afterbegin",
    box(
      L("New scenario · 24 May 2026", "Neues Szenario · 24. Mai 2026"),
      noteX(
        gameX.home +
          " vs " +
          gameX.away +
          " · Dixon–Coles · " +
          L("hypothetical, Barça perspective", "hypothetisch, aus Barça-Sicht"),
      ) +
        [L("Win", "Sieg"), L("Draw", "Remis"), L("Loss", "Niederlage")]
          .map((k, j) => rail(k, pct(p[j]), p[j] * 100, j === 2))
          .join("") +
        "<details><summary>" +
        L("How the scoring rates were built", "Berechnung der Torraten") +
        "</summary>" +
        noteX(
          L(
            "Add each column and exponentiate for the scoring rate. The low-score adjustment and temperature apply after this step. H = home, A = away.",
            "Spalten addieren und exponentieren. Danach folgen die Korrektur für niedrige Ergebnisse und die Temperaturkalibrierung. H = Heim, A = Auswärts.",
          ),
        ) +
        table(
          [L("Log rate", "Log-Rate"), gameX.home, gameX.away],
          [
            [
              L("Intercept", "Konstante"),
              ...gameX.intercepts.map((x) => fixed(x, 4)),
            ],
            ...labels.map((name, j) => [
              name,
              ...gameX.effects.map((c) => fixed(c[j], 4)),
            ]),
            ["λ", ...gameX.rates.map((x) => fixed(x, 3))],
          ],
        ) +
        "</details>",
    ) +
      '<h2 style="margin-top:24px">' +
      L("Original forecast · v1", "Ursprüngliche Prognose · v1") +
      "</h2>",
  );
}
