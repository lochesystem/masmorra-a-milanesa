const vm = require("node:vm");
const fs = require("node:fs");
const files = ["world.js", "story.js", "campaign.js", "roster.js"];
const source = files.map(f => fs.readFileSync(__dirname + "/" + f, "utf8")).join("\n");
vm.runInNewContext(source + `
const voices = {}, brigades = {}, sprite = id => id, names = Array.from({length:33},(_,i)=>String(i));
let g, lesson = false, key = "save";
registerGuests();
const route = regions.map(r=>r.id);
const draws = new Set();
for(let seed=1;seed<=10000;seed++) {
  const lineup = drawBosses(route,seed);
  assert.equal(lineup.salao,17);
  assert.equal(new Set(Object.values(lineup)).size,3);
  for(const region of ["vapor","cartorio"]) {
    const id = lineup[region];
    assert(visitingBosses.includes(id));
    assert.equal(script[region+"Post"+id][1][1],names[id]);
    draws.add(region+":"+id);
  }
}
assert.equal(draws.size,22);
assert(!JSON.stringify(script).includes("scene1"));
for(const [region,id,expected] of [["salao",25,"camp"],["vapor",17,"camp"],["cartorio",25,"battle"],["salao",17,"battle"]]) {
  g={region,mode:"battle",lineup:{vapor:9,cartorio:13,salao:17,[region]:id},
    encounter:"boss",crew:{id},en:[{id:18},{leader:true,id},{id:21}]};
  localStorage.saverest=JSON.stringify({...g,mode:"camp",hp:41});
  migrateStory();
  assert.equal(g.mode,expected);
  if(expected==="camp") assert.equal(g.hp,41);
  assert.equal(g.lineup.salao,17);
  assert.notEqual(g.lineup.vapor,17);
  assert.notEqual(g.lineup.vapor,g.lineup.cartorio);
}
function go(mode){g.mode=mode}
for(const memory of ["prato","banco"]) {
  g={memory};
  story("finale","end");
  assert.equal(script.finale[g.line][4],memory);
  advance();
  assert.equal(script.finale[g.line][4],memory);
  advance();
  assert.equal(script.finale[g.line][1],"Chef Mil-Folhas");
}
`, { assert: require("node:assert/strict"), localStorage: new MapWithStorage() });
function MapWithStorage(){
  this.getItem = k => this[k] ?? null;
  this.setItem = (k,v) => {this[k]=v};
}
console.log("OK · 10.000 sorteios, 22 encontros, saves antigos e duas lembranças");
