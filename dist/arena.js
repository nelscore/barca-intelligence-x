let game = games.find((g) => g.id === 267569),
  shotIndex = game.shots.length - 1,
  mode = "Freeze frame",
  playing = null,
  sideFilter = "Both teams",
  outFilter = "All shots",
  focusPlayer = "",
  statsView = "Team stats",
  listPage = 0;
const club = (s) => (s ? game.away : game.home),
  isBarca = (s) => club(s) === "Barcelona",
  badge = (s) =>
    '<img class="badge" alt="" src="' +
    (isBarca(s) ? "crest" : "madrid") +
    '.svg">',
  dateLabel = (d) =>
    new Date(d + "T12:00:00Z").toLocaleDateString(de ? "de-DE" : "en-GB", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  teamColor = (s) => (isBarca(s) ? "#1658f0" : "#e23c62"),
  teamShots = (s) => game.shots.filter((t) => t.side == s),
  xG = (s) => sum(teamShots(s), "xg"),
  resultLabel = (x) =>
    ({
      "Off T": "Off target",
      Wayward: "Off target",
      "Saved To Post": "Saved to post",
      "Saved Off Target": "Saved wide",
    })[x] || x,
  goal = (t) => t.out === "Goal",
  selected = () => game.shots[shotIndex];
const sym = (d, size = 18) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
  d +
  '"/></svg>';
const prev = sym("M15 5l-7 7 7 7"),
  next = sym("M9 5l7 7-7 7"),
  playIcon =
    '<svg width="17" height="17" viewBox="0 0 18 18" fill="currentColor"><path d="M4 2L16 9 4 16Z"/></svg>',
  goalIcon =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7l5 4-2 6H9l-2-6z" fill="currentColor"/><path d="M12 2v5M2 9l5 2m10 0 5-2M9 17l-3 3m9-3 3 3"/></svg>';
function scopeShots() {
  return game.shots
    .map((t, i) => ({ t, i }))
    .filter(
      ({ t }) =>
        (sideFilter == "Both teams" || club(t.side) == sideFilter) &&
        (outFilter == "All shots" ||
          (outFilter == "Goals" ? goal(t) : resultLabel(t.out) == outFilter)) &&
        (!focusPlayer || t.name === focusPlayer),
    );
}
function stopReplay() {
  clearInterval(playing);
  playing = null;
}
function chooseGame(id) {
  stopReplay();
  game = games.find((g) => g.id == id);
  shotIndex = game.shots.findLastIndex(goal);
  if (shotIndex < 0) shotIndex = game.shots.length - 1;
  focusPlayer = "";
  sideFilter = "Both teams";
  outFilter = "All shots";
  listPage = 0;
  arena();
}
function stageSelect(i, manual = true) {
  if (manual) stopReplay();
  shotIndex = i;
  if (!scopeShots().some((s) => s.i === i)) {
    sideFilter = "Both teams";
    outFilter = "All shots";
    focusPlayer = "";
  }
  listPage = Math.floor(scopeShots().findIndex((s) => s.i === i) / 7);
  updateFrame();
  lower();
}
function step(n, manual = true) {
  let s = scopeShots(),
    at = s.findIndex((o) => o.i === shotIndex);
  if (s.length) stageSelect(s[(at + n + s.length) % s.length].i, manual);
}
function replay() {
  if (playing) {
    stopReplay();
    updateFrame();
    return;
  }
  let s = scopeShots();
  if (!s.length) return;
  if (s.at(-1).i === shotIndex) stageSelect(s[0].i, false);
  playing = setInterval(() => {
    if (shotIndex === scopeShots().at(-1).i) {
      stopReplay();
      updateFrame();
    } else step(1, false);
  }, 2300);
  updateFrame();
}
function filterEvents(el) {
  stopReplay();
  focusPlayer = "";
  if (el.id === "sideChoice") sideFilter = el.value;
  else outFilter = el.value;
  let s = scopeShots();
  if (!s.length) {
    outFilter = "All shots";
    s = scopeShots();
  }
  if (!s.length) {
    outFilter = "All shots";
    s = scopeShots();
  }
  stageSelect(s[0].i);
}
function arena() {
  listPage = Math.floor(scopeShots().findIndex((s) => s.i === shotIndex) / 7);
  $("#out").innerHTML =
    `<section class="context"><div><span class="eyebrow"><i></i> MATCH ARCHIVE</span><h2>El Clásico</h2></div>
 <div class="choose"><button class="share" onclick="copyShot(this)" aria-label="Copy shot link" title="Copy shot link">${sym("M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2", 16)}<span>Copy shot link</span></button><button aria-label="Previous fixture" onclick="chooseGame(games[(games.indexOf(game)+1)%games.length].id)">${prev}</button><select aria-label="Choose fixture" onchange="chooseGame(this.value)">${games.map((g) => '<option value="' + g.id + '" ' + (g === game ? "selected" : "") + ">" + dateLabel(g.date) + "　·　" + (g.home == "Barcelona" ? "BAR" : "RMA") + " " + g.score.join("–") + " " + (g.home == "Barcelona" ? "RMA" : "BAR") + "</option>").join("")}</select><button aria-label="Next fixture" onclick="chooseGame(games[(games.indexOf(game)+games.length-1)%games.length].id)">${next}</button></div></section>
 <div class="theatre"><section class="fixture"><div class="tint"></div><div class="bigten">10</div><div class="league"><div class="strips"></div>LA LIGA　·　${season(B.find((r) => r.played == game.date).season)}<span>FULL TIME</span></div>
 <div class="crests"><div>${badge(0)}<b>${club(0)}</b></div><div class="final">${game.score[0]}<i>–</i>${game.score[1]}</div><div>${badge(1)}<b>${club(1)}</b></div></div>
 <div class="place">${dateLabel(game.date)}　 ·　 ${game.stadium.replace("Spotify ", "").replace(/^Bernabéu$/, "Santiago Bernabéu")}</div>
 <div class="goalhead">GOAL TIMELINE <small>Jump to shot ↗</small></div><div id="goals"></div>
 <button class="fixturesLink" onclick="chosen='Real Madrid';go(2)">View all 22 league meetings ${next}</button></section>
 <section class="stage"><div class="panelbar"><h2>Shot explorer</h2><div class="mode">${["Freeze frame", "Build-up", "Shot map"].map((s, i) => '<button data-key="' + s + '" onclick="setMode(' + i + ')">' + s + "</button>").join("")}</div></div><div id="pitch"></div><div id="remote"></div></section></div>
 <div id="insight"></div><div class="analytics"><section class="block"><div class="panelbar"><h2>Expected goals</h2><small>Running total · xG</small></div><div id="flow"></div></section><section class="block" id="stats"></section></div>
 <section class="block log" id="log"></section><div class="source"><img width="29" src="sb.svg" alt=""> <div><b>StatsBomb Open Data</b><br>315/317 shots have player locations. No continuous tracking. 317 shots from 11 selected La Liga Clásicos. Player locations are recorded at the shot, with both teams attacking the same goal in this view. Shot lines connect recorded start and end points.</div><a href="https://github.com/statsbomb/open-data/blob/master/data/events/${game.id}.json" target="_blank" rel="noopener">Source events ↗</a></div>`;
  updateFrame();
  lower();
}
function setMode(n) {
  mode = ["Freeze frame", "Build-up", "Shot map"][n];
  updateFrame();
}
function updateFrame() {
  let t = selected(),
    all = scopeShots(),
    ix = all.findIndex((x) => x.i === shotIndex);
  $("#goals").innerHTML =
    game.shots
      .map((p, i) =>
        goal(p)
          ? `<button class="${i == shotIndex ? "lit" : ""}" onclick="setMode(0);stageSelect(${i})"><time>${p.clock}</time>${goalIcon}<b>${p.name}</b><small>${isBarca(p.side) ? "BAR" : "RMA"}</small></button>`
          : "",
      )
      .join("") || "<p>No goals. Select an attempt on the timeline.</p>";
  document
    .querySelectorAll(".stage .mode button")
    .forEach((e) => e.setAttribute("aria-pressed", e.dataset.key === mode));
  $("#pitch").innerHTML =
    field(t) +
    `<div class="annotation"><div><strong>${t.clock}</strong><span>${resultLabel(t.out)}</span></div><b>${t.name}</b><small>${t.foot}　·　${t.xg.toFixed(3)} xG</small></div><div class="pitch-key"><i></i>Barça　<i></i>Real Madrid</div><div class="pitch-note">${mode == "Freeze frame" ? (t.players.length ? "Recorded positions" : "Player positions unavailable") : mode == "Build-up" ? (t.seq.length ? "Last " + t.seq.length + " completed passes" : "No recorded build-up passes") : "Size = xG　·　Gold ring = goal"}</div><div id="hint"></div>`;
  $("#remote").innerHTML =
    `<div class="transport"><button aria-label="Previous shot" onclick="step(-1)">${prev}</button><button class="replay" aria-label="${playing ? "Pause" : "Play"} shots" onclick="replay()">${playing ? "Ⅱ" : playIcon}</button><button aria-label="Next shot" onclick="step(1)">${next}</button></div><div class="ticks">${all.map(({ t: s, i }) => `<button aria-label="${s.clock} ${s.name} ${s.out}" title="${s.clock} ${s.name} · ${resultLabel(s.out)}" class="${i == shotIndex ? "current" : ""}" onclick="stageSelect(${i})"><i style="height:${goal(s) ? 30 : Math.min(24, 9 + s.xg * 60)}px;background:${i === shotIndex ? "#f9b830" : teamColor(s.side)}"></i></button>`).join("")}</div><small>${ix + 1} / ${all.length}</small>`;
  if ($("#flow")) flow();
  insights();
}
function field(t) {
  let isBuild = mode === "Build-up",
    map = mode === "Shot map",
    depth = isBuild
      ? 120
      : map
        ? Math.max(50, ...scopeShots().map((x) => 125 - x.t.xy[0]))
        : Math.max(35, 126 - t.xy[0], ...t.players.map((p) => 124 - p[2]));
  let W = 840,
    H = 400,
    hi = 36,
    lo = 394;
  function xy(x, y) {
    let u = (120 - x) / depth;
    return [420 + (y - 40) * (7.85 + 2.7 * u), hi + u * (lo - hi)];
  }
  let pts = (a) => a.map((p) => xy(...p).join(",")).join(" "),
    line = (a, color = "#d5ffeea6", w = 1.5, other = "") =>
      '<polyline points="' +
      pts(a) +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="' +
      w +
      '" ' +
      other +
      "/>",
    circle = (at, r, fill, stroke = "none", w = 1) =>
      '<circle cx="' +
      at[0] +
      '" cy="' +
      at[1] +
      '" r="' +
      r +
      '" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="' +
      w +
      '"/>',
    poly = (p, c) => '<polygon points="' + pts(p) + '" fill="' + c + '"/>';
  let pitch = [
      [120, 0],
      [120, 80],
      [120 - depth, 80],
      [120 - depth, 0],
    ],
    traces = "";
  let s =
    `<svg viewBox="0 0 840 400" role="group" aria-label="Shot locations facing the top goal" class="field"><defs><linearGradient id="grass" x2="0" y2="1"><stop stop-color="#11594f"/><stop offset="1" stop-color="#13735f"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".81" numOctaves="2" stitchTiles="stitch"/></filter><pattern id="net" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5V5" fill="none" stroke="#fff" stroke-width=".65"/></pattern><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5 0 5Z" fill="#ffdc54"/></marker></defs><rect width="840" height="400" fill="#0c443e"/>` +
    poly(pitch, "url(#grass)");
  for (let i = 0; i < 10; i += 2)
    s += poly(
      [
        [120 - depth, 8 * i],
        [120, 8 * i],
        [120, 8 * i + 8],
        [120 - depth, 8 * i + 8],
      ],
      "#ffffff0c",
    );
  s +=
    '<rect width="840" height="400" filter="url(#grain)" opacity=".12"/>' +
    line([...pitch, pitch[0]]) +
    line([
      [120, 18],
      [102, 18],
      [102, 62],
      [120, 62],
    ]) +
    line([
      [120, 30],
      [114, 30],
      [114, 50],
      [120, 50],
    ]) +
    circle(xy(108, 40), 2.6, "#e4fff0");
  s += line(
    Array.from({ length: 41 }, (_, i) => {
      let a = (i / 40 - 0.5) * 1.855;
      return [108 - 10 * Math.cos(a), 40 + 10 * Math.sin(a)];
    }),
  );
  if (isBuild)
    s +=
      line([
        [60, 0],
        [60, 80],
      ]) +
      line(
        Array.from({ length: 61 }, (_, i) => [
          60 + 10 * Math.sin((i * Math.PI) / 30),
          40 + 10 * Math.cos((i * Math.PI) / 30),
        ]),
      ) +
      line([
        [0, 18],
        [18, 18],
        [18, 62],
        [0, 62],
      ]) +
      line([
        [0, 30],
        [6, 30],
        [6, 50],
        [0, 50],
      ]);
  s +=
    '<path d="M388 36L391 12H449L452 36Z" fill="url(#net)" stroke="#fff" stroke-width="2"/><path d="M389 36V20H451V36" stroke="#fff" stroke-width="3" fill="none"/>';
  let spot = xy(...t.xy),
    end = xy(...t.end);
  if (!map) s += poly([t.xy, [120, 36], [120, 44]], "#fce06144");
  let info = (name, inside, action = "") =>
    '<g class="pin" tabindex="0" aria-label="' +
    name +
    '" onfocus="showHint(this)" onblur="clearHint()" onpointerenter="showHint(this)" onpointerleave="clearHint()" onclick="' +
    action +
    '" onkeydown="if(event.key===\'Enter\')this.click()">' +
    inside +
    "</g>";
  if (!isBuild && !map)
    t.players.forEach(([name, mate, x, y]) => {
      let p = xy(x, y),
        bar = isBarca(mate ? t.side : 1 - t.side);
      s += info(
        name,
        circle([p[0], p[1] + 3], 11, "#00232377") +
          circle(
            p,
            9,
            bar ? "#1652ff" : "white",
            bar ? "white" : "#e5e9f2",
            2,
          ) +
          circle(p, 3, bar ? "#ffa2ae" : "#152445"),
      );
    });
  if (isBuild)
    t.seq.forEach(([name, x, y, xx, yy], i) => {
      s +=
        line(
          [
            [x, y],
            [xx, yy],
          ],
          "#fff",
          2,
          'stroke-dasharray="6 4"',
        ) +
        info(
          i + 1 + " · " + name,
          circle(xy(x, y), 11, "#092553", "#fff", 1.5) +
            '<text text-anchor="middle" x="' +
            xy(x, y)[0] +
            '" y="' +
            (xy(x, y)[1] + 4) +
            '" fill="white" font-size="12">' +
            (i + 1) +
            "</text>",
        );
    });
  if (map)
    scopeShots()
      .sort((a, b) => b.t.xg - a.t.xg)
      .forEach(({ t: r, i }) => {
        let p = xy(...r.xy);
        s += info(
          r.clock +
            " " +
            r.name +
            " · " +
            resultLabel(r.out) +
            " · " +
            r.xg.toFixed(3) +
            " xG",
          circle(
            p,
            Math.max(5, Math.sqrt(r.xg) * 28),
            isBarca(r.side) ? "#2561ffcc" : "#ffffffcc",
            goal(r) ? "#ffcf36" : "#0e283e",
            goal(r) ? 3 : 1.1,
          ),
          "stageSelect(" + i + ")",
        );
      });
  s += line(
    [t.xy, t.end],
    "#ffdc54",
    3.3,
    'marker-end="url(#arrow)" stroke-dasharray="8 4" pointer-events="none"',
  );
  s +=
    '<g pointer-events="none">' +
    circle(spot, 21, "#ffe65a33", "#ffe764", 1.4) +
    circle(spot, 12, "#ffdb42", "#fff9d2", 2) +
    circle(spot, 4, "#46330e");
  let name = t.name.split(" ").at(-1),
    y = spot[1] + 44,
    x = Math.max(78, Math.min(762, spot[0]));
  if (y > 355) y = spot[1] - 32;
  if (!map)
    s +=
      '<rect x="' +
      (x - 72) +
      '" y="' +
      (y - 20) +
      '" width="144" height="30" fill="#051a28" rx="7"/><text x="' +
      x +
      '" y="' +
      y +
      '" fill="white" font-size="15" text-anchor="middle" font-weight="700">' +
      name +
      "　" +
      t.clock +
      "</text>";
  return s + "</g></svg>";
}
function showHint(e) {
  $("#hint").textContent = e.getAttribute("aria-label");
}
function clearHint() {
  $("#hint").textContent = "";
}
function flow() {
  let top = Math.ceil(Math.max(xG(0), xG(1), 1) * 2) / 2,
    end = Math.max(94, ...game.shots.map((s) => s.minute)),
    X = (n) => 31 + (n * 497) / end,
    Y = (v) => 194 - (162 * v) / top;
  let s = '<svg viewBox="0 0 550 225" fill="#6c758b" font-size="11">';
  for (let i = 0; i <= 4; i++) {
    let y = Y((i * top) / 4);
    s +=
      '<path d="M31 ' +
      y +
      'H528" stroke="#d8dce8" stroke-dasharray="3 4"/><text x="0" y="' +
      (y + 4) +
      '">' +
      Number(((i * top) / 4).toFixed(2)) +
      "</text>";
  }
  for (let n = 0; n <= 90; n += 15)
    s +=
      '<text text-anchor="middle" x="' + X(n) + '" y="215">' + n + "′</text>";
  s +=
    '<path d="M' + X(45) + ' 20V195" stroke="#98a1bb" stroke-dasharray="4 3"/>';
  let marks = "";
  for (let k of [0, 1]) {
    let value = 0,
      path = "M31 194",
      col = teamColor(k);
    game.shots.forEach((t, i) => {
      if (t.side != k) return;
      value += t.xg;
      let x = X(t.minute),
        y = Y(value);
      path += "H" + x + "V" + y;
      marks +=
        '<g class="jump" onclick="stageSelect(' +
        i +
        ')"><title>' +
        t.clock +
        " " +
        t.name +
        " · " +
        t.xg.toFixed(3) +
        ' xG</title><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        (goal(t) ? 5 : 2.7) +
        '" fill="' +
        col +
        '" stroke="#fff" stroke-width="1"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="7" fill="transparent"/></g>';
    });
    s +=
      '<path d="' +
      path +
      'H528" fill="none" stroke="' +
      col +
      '" stroke-width="2.8"/>';
  }
  s +=
    '<path d="M' +
    X(selected().minute) +
    ' 19V195" stroke="#16223d" stroke-width="1.4" stroke-dasharray="5 3"/>' +
    marks +
    "</svg>";
  $("#flow").innerHTML =
    '<div class="total">' +
    [0, 1]
      .map(
        (k) =>
          '<b style="color:' +
          teamColor(k) +
          '">●　' +
          club(k) +
          "　" +
          xG(k).toFixed(2) +
          "</b>",
      )
      .join("") +
    "</div>" +
    s +
    "<small>Choose a point to inspect the attempt. Larger dots mark goals.</small>";
}
function statsRender() {
  let tabs = ["Team stats", "Shooters", "Passing", "Network"];
  let v =
    '<div class="panelbar"><div class="mode">' +
    tabs
      .map(
        (l, i) =>
          '<button aria-pressed="' +
          (l == statsView) +
          '" data-key="' +
          l +
          '" onclick="statsView=this.dataset.key;statsRender()">' +
          l +
          "</button>",
      )
      .join("") +
    "</div></div>";
  if (statsView === "Team stats") {
    v +=
      '<div class="teams">' +
      [0, 1].map((i) => "<span>" + badge(i) + club(i) + "</span>").join("") +
      "</div>";
    let numbers = [0, 1].map((i) => [
      teamShots(i).length,
      teamShots(i).filter((r) =>
        ["Goal", "Saved", "Saved To Post"].includes(r.out),
      ).length,
      game.stats[i][0],
      (100 * game.stats[i][0]) / game.stats[i][1],
      game.stats[i][2],
    ]);
    v += [
      "Shots",
      "On target",
      "Completed passes",
      "Pass completion",
      "Corners",
    ]
      .map((l, i) => {
        let a = numbers[0][i],
          b = numbers[1][i],
          p = (100 * a) / (a + b || 1),
          fmt = (n) => (i == 3 ? n.toFixed(1) + "%" : n);
        return (
          '<div class="compare"><div><b>' +
          fmt(a) +
          "</b>" +
          l +
          "<b>" +
          fmt(b) +
          '</b></div><div class="duel" style="background:' +
          teamColor(1) +
          '"><i style="background:' +
          teamColor(0) +
          ";width:" +
          p +
          '%"></i></div></div>'
        );
      })
      .join("");
  } else if (statsView === "Shooters") {
    let names = [...new Set(game.shots.map((r) => r.name))]
      .map((n) => [n, game.shots.filter((r) => r.name == n)])
      .sort((a, b) => sum(b[1], "xg") - sum(a[1], "xg"));
    v +=
      '<div class="scroll">' +
      table(
        ["Player", "Shots", "Goals", "xG"],
        names.map(([n, r]) => [
          '<button class="op" onclick="follow(this.innerText)">' +
            n +
            "</button>",
          r.length,
          r.filter(goal).length,
          sum(r, "xg").toFixed(2),
        ]),
      ) +
      "</div><small>Choose a player to isolate their shots.</small>";
  } else if (statsView === "Network") v += networkView();
  else
    v +=
      '<div class="scroll">' +
      table(
        ["Completed pass", "Team", "Count"],
        game.network
          .flatMap((list, k) =>
            list.map(([a, b, n]) => [
              a + " → " + b,
              isBarca(k) ? "BAR" : "RMA",
              n,
            ]),
          )
          .sort((a, b) => b[2] - a[2])
          .slice(0, 15),
      ) +
      "</div>";
  $("#stats").innerHTML = v;
}
function follow(n) {
  sideFilter = "Both teams";
  outFilter = "All shots";
  focusPlayer = n;
  mode = "Shot map";
  stageSelect(scopeShots()[0].i);
  $(".stage").scrollIntoView({ block: "center" });
}
function logs() {
  let list = scopeShots(),
    n = Math.ceil(list.length / 7);
  listPage = Math.max(0, Math.min(listPage, n - 1));
  $("#log").innerHTML =
    '<div class="panelbar"><h2>Shot log <small>　' +
    list.length +
    ' attempts</small></h2><div class="choices">' +
    (focusPlayer
      ? "<button onclick=\"focusPlayer='';stageSelect(shotIndex)\">" +
        focusPlayer +
        " ×</button>"
      : "") +
    '<select id="sideChoice" onchange="filterEvents(this)" aria-label="Shooting team">' +
    opts(["Both teams", game.home, game.away], sideFilter) +
    '</select><select id="outChoice" onchange="filterEvents(this)" aria-label="Shot outcome">' +
    opts(
      [
        "All shots",
        ...new Set(
          game.shots
            .filter(
              (s) => sideFilter == "Both teams" || club(s.side) == sideFilter,
            )
            .map((s) => (goal(s) ? "Goals" : resultLabel(s.out))),
        ),
      ],
      outFilter,
    ) +
    '</select></div></div><div class="scrollX">' +
    table(
      ["Time", "Team", "Shooter", "Body part", "Outcome", "xG", "Inspect"],
      list
        .slice(7 * listPage, 7 * listPage + 7)
        .map(({ t, i }) => [
          t.clock,
          club(t.side),
          t.name,
          t.foot,
          resultLabel(t.out),
          t.xg.toFixed(3),
          '<button class="op" onclick="stageSelect(' +
            i +
            ");document.querySelector('.stage').scrollIntoView({block:'center'})\">" +
            (shotIndex == i ? "Selected" : "View ↗") +
            "</button>",
        ]),
    ) +
    '</div><div class="pages"><button class="shotexport" onclick="shotExport()">Export filtered shots ↓</button><button aria-label="Previous shots" ' +
    (!listPage ? "disabled" : "") +
    ' onclick="listPage--;logs()">' +
    prev +
    "</button> " +
    (listPage + 1) +
    " / " +
    n +
    ' <button aria-label="More shots" ' +
    (listPage == n - 1 ? "disabled" : "") +
    ' onclick="listPage++;logs()">' +
    next +
    "</button></div>";
}
function lower() {
  statsRender();
  logs();
}
let netTeam = 0;
function networkView() {
  const places = game.nodes[netTeam],
    edges = game.network[netTeam],
    linkColor = teamColor(netTeam),
    top = edges[0][2];
  let links = "",
    dots = "";
  for (let [p, q, n] of edges) {
    if (!places[p] || !places[q]) continue;
    let [x, y] = places[p],
      [a, b] = places[q];
    links +=
      '<line x1="' +
      x +
      '" y1="' +
      y +
      '" x2="' +
      a +
      '" y2="' +
      b +
      '" stroke="' +
      linkColor +
      '" opacity=".53" stroke-width="' +
      (2 * n) / top +
      '"><title>' +
      p +
      " → " +
      q +
      " · " +
      n +
      "</title></line>";
  }
  for (let [key, [x, y, n]] of Object.entries(places)) {
    if (!edges.some((e) => e.includes(key))) continue;
    dots +=
      '<g class="pin" tabindex="0" aria-label="' +
      key +
      " · " +
      n +
      ' completed passes" onfocus="netLabel(this)" onpointerenter="netLabel(this)" onclick="netLabel(this)"><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (1.4 + Math.sqrt(n) * 0.19) +
      '" fill="' +
      linkColor +
      '" stroke="white" stroke-width=".4"/><title>' +
      key +
      "</title></g>";
  }
  return (
    '<div class="netbar"><select aria-label="Passing network team" onchange="netTeam=this.selectedIndex;statsRender()">' +
    opts([game.home, game.away], club(netTeam)) +
    '</select><small id="netplayer">Select a player dot</small></div><svg class="net" viewBox="0 0 120 80"><rect width="120" height="80" fill="#f1f6fd"/><path stroke="#94acc9" fill="none" stroke-width=".4" d="M1 1h118v78H1zM60 1v78M1 18h17v44H1M119 18h-17v44h17"/><circle cx="60" cy="40" r="10" stroke="#94acc9" fill="none" stroke-width=".4"/>' +
    links +
    dots +
    "</svg><small>Mean pass origins · 12 most frequent passing pairs · Attack →</small>"
  );
}
function netLabel(el) {
  $("#netplayer").textContent = el.getAttribute("aria-label");
}
function insights() {
  let t = selected(),
    rank = 1 + game.shots.filter((o) => o.xg > t.xg).length,
    best = game.shots.reduce((a, b) => (a.xg >= b.xg ? a : b)),
    idx = game.shots.indexOf(best);
  $("#insight").innerHTML =
    '<span class="tagline">SHOT INSIGHT</span><span>' +
    t.name +
    " at " +
    t.clock +
    " ranked <b>" +
    rank +
    " of " +
    game.shots.length +
    "</b> by expected goals. The model rated this chance at <b>" +
    pct(t.xg) +
    '</b>.</span><button onclick="setMode(0);stageSelect(' +
    idx +
    ");document.querySelector('.stage').scrollIntoView({block:'center'})\">Highest xG · " +
    best.clock +
    " ↗</button>";
}
async function copyShot(el) {
  let link = new URL(location.href);
  link.search = de ? "?lang=de" : "";
  link.hash = "centre";
  link.searchParams.set("match", game.id);
  link.searchParams.set("shot", shotIndex + 1);
  link.searchParams.set(
    "mode",
    ["Freeze frame", "Build-up", "Shot map"].indexOf(mode),
  );
  try {
    await navigator.clipboard.writeText(link.href);
    let before = el.innerHTML;
    el.innerHTML = "✓ Copied";
    el.disabled = true;
    setTimeout(() => {
      el.innerHTML = before;
      el.disabled = false;
    }, 1900);
  } catch {
    let d = $("#details");
    d.innerHTML =
      '<button onclick="this.parentNode.close()" style="float:right">×</button><h2>Share this shot</h2><p>Select and copy this link.</p><input readonly style="width:100%;padding:10px" value="' +
      link.href +
      '">';
    d.showModal();
    d.querySelector("input").select();
  }
}
function shotExport() {
  let rows = [
      [
        "StatsBomb match",
        "Date",
        "Team",
        "Minute",
        "Player",
        "Shot result",
        "xG",
        "Body part",
        "x",
        "y",
      ],
      ...scopeShots().map(({ t }) => [
        game.id,
        game.date,
        club(t.side),
        t.clock,
        t.name,
        resultLabel(t.out),
        t.xg,
        t.foot,
        ...t.xy,
      ]),
    ],
    a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\ufeff" +
          rows
            .map((row) =>
              row
                .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
                .join(","),
            )
            .join("\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "StatsBomb-Clasico-" + game.date + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const params = new URLSearchParams(location.search),
  shared = games.find((x) => x.id == params.get("match"));
if (shared) {
  game = shared;
  let q = Number(params.get("shot")) - 1;
  shotIndex =
    Number.isInteger(q) && q >= 0 && q < game.shots.length
      ? q
      : game.shots.length - 1;
  mode =
    ["Freeze frame", "Build-up", "Shot map"][Number(params.get("mode"))] ||
    "Freeze frame";
}
show();
