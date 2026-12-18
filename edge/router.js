export default {
  fetch(request) {
    const u = new URL(request.url),
      p = u.pathname,
      q = u.searchParams;
    if (!["GET", "HEAD"].includes(request.method))
      return new Response(null, { status: 405 });
    if (p.startsWith("/api/")) {
      const { rows, ...lab } = JSON.parse(files["/lab.json"][1]),
        pairs = JSON.parse(files["/pairs.json"][1]);
      const json = (v, status = 200) =>
        new Response(request.method === "HEAD" ? null : JSON.stringify(v), {
          status,
          headers: { "content-type": "application/json; charset=utf-8" },
        });
      if (p === "/api/health")
        return json({
          status: "ok",
          through: "2026-09-20",
          model: lab.best,
          replays: rows.length,
          pairs: pairs.length,
        });
      if (p === "/api/clubs")
        return json([...new Set(pairs.map((x) => x.home))].sort());
      if (p === "/api/model-audit") return json(lab);
      if (p === "/api/matches")
        return json(
          rows.filter((x) =>
            [x.home, x.away].includes(q.get("team") ?? "FC Barcelona"),
          ),
        );
      if (p === "/api/predict") {
        const h = q.get("home"),
          a = q.get("away");
        if (h === null || a === null || h.length > 64 || a.length > 64)
          return json({ detail: "Specify home and away" }, 422);
        const found = pairs.find((x) => x.home === h && x.away === a);
        if (found)
          return json({
            kind: "hypothetical",
            as_of: "2026-09-20",
            scenario_date: "2026-09-27",
            ...found,
          });
      }
      if (p.startsWith("/api/replay/")) {
        const v = rows.find((x) => String(x.match_id) === p.slice(12));
        if (v) return json(v);
      }
      return json({ detail: "Unknown fixture or route" }, 404);
    }
    const f = files[p === "/" ? "/index.html" : p];
    if (!f) return new Response("Not found", { status: 404 });
    const [mime, data, binary] = f;
    return new Response(
      request.method === "HEAD"
        ? null
        : binary
          ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
          : data,
      {
        headers: {
          "Content-Type": mime,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-cache",
        },
      },
    );
  },
};
