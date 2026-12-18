// RFEF Art. 29. Reapply the rules to any smaller tied group.
function resolveTie(
  group,
  points,
  goalDiff,
  gf,
  pairPts,
  pairGD,
  random,
  flag,
) {
  if (group.length < 2) return group;
  const mini = (m) => (i) => group.reduce((s, j) => s + m[i * 20 + j], 0);
  for (const key of [
    ...(group.length > 2 ? [mini(pairPts)] : []),
    mini(pairGD),
    (i) => goalDiff[i],
    (i) => gf[i],
  ]) {
    let buckets = new Map();
    for (let i of group) {
      let k = key(i);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(i);
    }
    if (buckets.size > 1)
      return [...buckets.keys()]
        .sort((a, b) => b - a)
        .flatMap((k) =>
          resolveTie(
            buckets.get(k),
            points,
            goalDiff,
            gf,
            pairPts,
            pairGD,
            random,
            flag,
          ),
        );
  }
  flag.count++;
  return group
    .map((i) => [random(), i])
    .sort((a, b) => a[0] - b[0])
    .map((r) => r[1]);
}
function simulate({
  rows,
  barca,
  rival,
  seed,
  strength,
  home,
  pace,
  override,
  score,
  target,
}) {
  let state = seed >>> 0,
    rand = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  function cdf(rate) {
    let v = Math.exp(-rate),
      s = v,
      a = [s];
    for (let i = 1; i < 40 && s < 1 - 1e-14; i++) {
      v *= rate / i;
      s += v;
      a.push(s);
    }
    return a;
  }
  function sample(a) {
    let u = rand(),
      i = 0;
    while (i < a.length - 1 && u > a[i]) i++;
    return i;
  }
  let schedule = rows.map(([h, a, x, y, m, n], i) => [
    h,
    a,
    x,
    y,
    x === null ? cdf(m * pace * home * (h === barca ? strength : 1)) : null,
    x === null ? cdf(n * pace * (a === barca ? strength : 1)) : null,
    i,
  ]);
  let hist = Array(115).fill(0),
    first = 0,
    top = 0,
    above = 0,
    pts = 0,
    pos = 0,
    hit = 0,
    win = 0,
    flag = { count: 0 },
    N = 10000;
  let p = new Int16Array(20),
    gd = new Int16Array(20),
    gf = new Int16Array(20),
    pp = new Int16Array(400),
    pg = new Int16Array(400);
  for (let k = 0; k < N; k++) {
    p.fill(0);
    gd.fill(0);
    gf.fill(0);
    pp.fill(0);
    pg.fill(0);
    for (let [h, a, x, y, m, n, i] of schedule) {
      if (x === null) {
        x = sample(m);
        y = sample(n);
        if (i === override && score) [x, y] = score;
      }
      let z = x - y,
        u = z > 0 ? 3 : z === 0 ? 1 : 0,
        v = z < 0 ? 3 : z === 0 ? 1 : 0;
      if (i === override && (h === barca ? u : v) === 3) win++;
      gf[h] += x;
      gf[a] += y;
      gd[h] += z;
      gd[a] -= z;
      p[h] += u;
      p[a] += v;
      pp[h * 20 + a] += u;
      pp[a * 20 + h] += v;
      pg[h * 20 + a] += z;
      pg[a * 20 + h] -= z;
    }
    let tied = [],
      rank = 1,
      b = p[barca];
    for (let i = 0; i < 20; i++) {
      if (p[i] === b) tied.push(i);
      if (p[i] > b) rank++;
    }
    let order = resolveTie(tied, p, gd, gf, pp, pg, rand, flag);
    rank += order.indexOf(barca);
    above += +(
      b > p[rival] ||
      (b === p[rival] && order.indexOf(barca) < order.indexOf(rival))
    );
    hist[b]++;
    pts += b;
    pos += rank;
    hit += +(b >= target);
    first += +(rank === 1);
    top += +(rank <= 4);
  }
  return {
    hist,
    points: pts / N,
    position: pos / N,
    title: first / N,
    top: top / N,
    above: above / N,
    hit: hit / N,
    win: win / N,
    lots: flag.count,
  };
}
function compareScenarios(o) {
  let base = simulate({ ...o, home: 1, strength: 1, pace: 1, score: null });
  return [
    base,
    o.strength === 1 && o.home === 1 && o.pace === 1 && !o.score
      ? base
      : simulate(o),
  ];
}
