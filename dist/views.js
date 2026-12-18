const $ = (x) => document.querySelector(x),
  sum = (a, k) => a.reduce((s, r) => s + r[k], 0),
  pct = (x) => (x * 100).toFixed(1) + "%",
  season = (y) => y + "/" + String(+y + 1).slice(2),
  years = [...new Set(B.map((r) => r.season))],
  card = (k, v) =>
    "<article><small>" + k + "</small><strong>" + v + "</strong></article>",
  row = (s) => "<div class=row>" + s + "</div>",
  grid = (a, b) =>
    "<div class=grid><article>" +
    a +
    "</article><article>" +
    b +
    "</article></div>",
  table = (cols, rows) =>
    "<table><tr>" +
    cols.map((x) => "<th>" + x + "</th>").join("") +
    "</tr>" +
    rows
      .map(
        (r) => "<tr>" + r.map((x) => "<td>" + x + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</table>",
  bar = (k, v, n, c = "#52c9e8") =>
    k +
    ' <b style="float:right">' +
    v +
    '</b><div class=bar><i style="width:' +
    n +
    "%;background:" +
    c +
    '"></i></div>',
  select = (a, id, v) =>
    '<select aria-label="' +
    id +
    '" id="' +
    id +
    '" onchange="draw()">' +
    a
      .map(
        (x) => "<option " + (v == x ? "selected" : "") + ">" + x + "</option>",
      )
      .join("") +
    "</select>",
  metrics = (a) =>
    row(
      card("MATCHES", a.length) +
        card(
          "WIN RATE",
          pct(a.filter((x) => x.points == 3).length / a.length),
        ) +
        card("GOALS", sum(a, "gf")) +
        card("POINTS", sum(a, "points")),
    ),
  history = (a) =>
    table(
      ["Date", "Opponent", "Venue", "Score"],
      a
        .slice()
        .reverse()
        .map((m) => [
          m.played,
          m.opponent,
          m.venue ? "H" : "A",
          m.gf + " – " + m.ga,
        ]),
    );
function views(page, o) {
  let html = "";
  if (page == 1) {
    let g = years.map((y) => {
      let a = B.filter((m) => m.season == y);
      return [season(y), ...["gf", "ga", "points"].map((k) => sum(a, k))];
    });
    html = grid(
      "<h2>Season totals</h2>" + table(["Season", "For", "Against", "Pts"], g),
      "<h2>Points out of 114</h2>" +
        g.map((r) => bar(r[0], r[3], (100 * r[3]) / 114)).join(""),
    );
  }
  if (page == 2) {
    let a = B.filter((m) => m.opponent == o);
    html =
      metrics(a) +
      grid(
        history(a),
        "<h2>Latest meeting</h2><p>Pre-match Elo · " +
          a.at(-1).played +
          "</p>" +
          bar("Barça", Math.round(a.at(-1).elo), a.at(-1).elo / 22) +
          bar(
            o,
            Math.round(a.at(-1).opp_elo),
            a.at(-1).opp_elo / 22,
            "#ec4277",
          ),
      );
  }
  if (page == 3) {
    let nodes = {};
    for (let p of P) {
      let r = (nodes[p.sender] ??= [0, 0, 0]);
      r[0] += p.x * p.completed;
      r[1] += p.y * p.completed;
      r[2] += p.completed;
    }
    let pitch = (s) =>
        '<svg viewBox="0 0 120 80" style="background:#104653"><g stroke="#79a69e" fill="none" stroke-width=".35"><rect x="1" y="1" width="118" height="78"/><path d="M60 1V79M119 18H102V62H119M1 18H18V62H1"/><circle cx="60" cy="40" r="10"/></g>' +
        s +
        "</svg>",
      xy = (k) => nodes[k].slice(0, 2).map((x) => x / nodes[k][2]);
    html =
      "<h2>Barcelona 1–3 Real Madrid · 24 Oct 2020</h2><p>One match only · StatsBomb Open Data · attack →</p>" +
      grid(
        "<h2>" +
          T.length +
          " shots · " +
          sum(T, "xg").toFixed(2) +
          " xG</h2>" +
          pitch(
            T.map(
              (s) =>
                '<circle cx="' +
                s.x +
                '" cy="' +
                s.y +
                '" r="' +
                Math.sqrt(s.xg) * 6 +
                '" fill="' +
                (s.result == "Goal" ? "#ffcd68" : "#5adaff") +
                '"><title>' +
                s.player +
                " " +
                s.minute +
                "′</title></circle>",
            ).join(""),
          ) +
          "<p>Circle area reflects shot quality. Gold marks a goal.</p>" +
          table(
            ["Shooter", "xG"],
            Object.keys(nodes)
              .filter((k) => T.some((t) => t.player == k))
              .map((k) => [
                k,
                sum(
                  T.filter((t) => t.player == k),
                  "xg",
                ).toFixed(2),
              ]),
          ),
        "<h2>Passing network</h2>" +
          pitch(
            P.filter((p) => p.completed >= 6 && nodes[p.receiver])
              .map((p) => {
                let [x, y] = xy(p.sender),
                  [a, b] = xy(p.receiver);
                return (
                  '<path d="M' +
                  x +
                  " " +
                  y +
                  "L" +
                  a +
                  " " +
                  b +
                  '" stroke="#52c9e8" opacity=".6" stroke-width="' +
                  p.completed / 14 +
                  '"/>'
                );
              })
              .join("") +
              Object.keys(nodes)
                .map((k) => {
                  let [x, y] = xy(k);
                  return (
                    '<circle cx="' +
                    x +
                    '" cy="' +
                    y +
                    '" r="1.5" fill="#ffcd68"><title>' +
                    k +
                    "</title></circle>"
                  );
                })
                .join(""),
          ) +
          "<p>Mean pass origins · links with 6+ completions. Hover for names.</p>" +
          table(
            ["Top combinations", "Passes"],
            P.slice()
              .sort((a, b) => b.completed - a.completed)
              .slice(0, 5)
              .map((p) => [p.sender + " → " + p.receiver, p.completed]),
          ),
      );
  }
  if (page == 4) {
    let s = S.find((s) => s.opponent == o && s.venue == $("#venue").value);
    html =
      "<p>Hypothetical fixture based on May 2026 data · Random Forest v1 · Barça perspective</p>" +
      row(
        s.probabilities
          .map((v, i) => card(["WIN", "DRAW", "LOSS"][i], pct(v)))
          .join(""),
      ) +
      grid(
        "<h2>Poisson scorelines</h2><p>Expected goals · " +
          s.goals.map((x) => x.toFixed(2)).join(" vs ") +
          "</p>" +
          Object.entries(s.scorelines)
            .map(([k, v]) => bar(k, pct(v), v * 400))
            .join(""),
        "<h2>Separate XGBoost explanation</h2><p>SHAP effects on the Barça win logit. Positive values favour Barça. h = home team, a = away team.</p>" +
          table(
            ["Feature", "Effect"],
            Object.entries(s.xgb_shap).map(([k, v]) => [k, v.toFixed(3)]),
          ),
      ) +
      "<p>These three models can disagree. The forest rarely picks a draw as the most likely result.</p>";
  }
  if (page == 5) {
    let s = $("#split").value,
      g = M.filter((m) => m.split == s).sort((a, b) => a.log_loss - b.log_loss);
    html =
      "<p>League-wide · 760 fixtures per split · validation 2022–24 · test 2024–26</p>" +
      grid(
        "<h2>Lower log loss is better</h2>" +
          table(
            ["Model", "Accuracy", "F1", "Loss", "Brier"],
            g.map((m) => [
              m.model,
              pct(m.accuracy),
              ...[m.macro_f1, m.log_loss, m.brier].map((v) => v.toFixed(3)),
            ]),
          ) +
          "<p>Forest chosen on validation log loss. Elo had the lowest test loss.</p>",
        "<h2>Forest errors</h2>" +
          table(
            ["Actual ↓", "Home", "Draw", "Away"],
            C["Forest " + s].map((r, i) => [["Home", "Draw", "Away"][i], ...r]),
          ) +
          "<p>Columns show predictions. " +
          (s == "test" ? "4 of 190" : "2 of 196") +
          " draws identified." +
          "</p>",
      );
  }
  return html;
}
