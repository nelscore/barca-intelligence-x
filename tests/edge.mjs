import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import fs from "node:fs";
const w = (await import(pathToFileURL(process.argv[2]))).default;
const run = (p) => w.fetch(new Request("https://local.test" + p));
for (const name of fs.readdirSync("dist")) {
  const r = await run("/" + name);
  assert.equal(r.status, 200);
  assert.deepEqual(
    Buffer.from(await r.arrayBuffer()),
    fs.readFileSync("dist/" + name),
  );
}
for (const p of [
  "/",
  "/api/health",
  "/api/predict?home=FC%20Barcelona&away=Real%20Madrid",
  "/api/matches",
  "/api/model-audit",
  "/api/clubs",
  "/api/replay/3421",
])
  assert.equal((await run(p)).status, 200, p);
assert.equal((await run("/api/replay/1")).status, 404);
assert.equal((await run("/api/predict")).status, 422);
console.log("PASS all assets byte-identical and edge endpoints");
