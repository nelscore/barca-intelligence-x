const fs = require("fs"),
  assert = require("assert");
eval(
  ["data", "events", "research", "sim"]
    .map((x) => fs.readFileSync("dist/" + x + ".js", "utf8"))
    .join("\n;") +
    `
assert.equal(games.length,11)
assert.equal(games.flatMap(g=>g.shots).length,317)
assert.equal(games.flatMap(g=>g.shots).filter(t=>t.players.length).length,315)
let o={seed:17,barca:teamsX.indexOf('FC Barcelona'),rival:teamsX.indexOf('Real Madrid'),home:1,pace:1,strength:1,target:90}
for(let [date,rows] of Object.entries(snapshots)){
 assert.equal(rows.length,380)
 const f=rows.filter(r=>r[2]===null)
 assert(f.every(r=>r.length===6&&r[3]===null&&r[4]>0&&r[5]>0))
 let v=simulate({...o,rows})
 assert.equal(v.hist.reduce((a,b)=>a+b),10000)
 if(!f.length){assert.equal(v.points,94);assert.equal(v.title,1)}
 if(date==='2025-12-31')assert.deepEqual(simulate({...o,rows}),v)
 console.log(date,f.length,v.points,v.title,v.lots)
}
let a=Array(400).fill(0);a[1]=-1;a[20]=1
assert.deepEqual(resolveTie([0,1],[],[10,0],[],[],a),[1,0])
`,
);
eval(
  fs.readFileSync("dist/scenarios.js", "utf8") +
    `
assert.equal(scenariosX.length,38)
for(let s of scenariosX){
 assert(Math.abs(s.prob.reduce((a,b)=>a+b)-1)<1e-9)
 assert(s.prob.every(v=>v>=0&&v<=1))
}
`,
);
