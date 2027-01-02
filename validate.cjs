const { regions, dungeon } = require("./world.js"),
  assert = require("assert");
for (let f of regions) {
  let unique = new Set(),
    min = 999;
  for (let s = 0; s < 1000; s++) {
    let { rows, w, start, end } = dungeon(f, s),
      a = rows.join(""),
      q = [start],
      seen = new Set(q),
      edges = 0;
    for (let i of q)
      for (let d of [1, -1, w, -w]) {
        let j = i + d;
        if (a[j] === "#" || a[j] === "G") continue;
        edges++;
        if (!seen.has(j)) {
          seen.add(j);
          q.push(j);
        }
      }
    let reachable = q.map((i) => a[i]).join("");
    assert.equal(reachable.split("K").length - 1, f.need);
    for(const c of "BUR")assert.ok(reachable.includes(c),f.id+" seed "+s+" missing "+c);
    assert.ok((a.match(/[JO]/g)||[]).length<=1);
    const amb = dungeon(f,s).ambushes;
    assert.equal(amb.length,2+f.act);
    assert.ok(amb.every(i=>seen.has(i)&&a[i]==="."));
    assert.ok(dungeon(f,s).seams.every(i=>a[i]==="#"));
    assert.ok(
      reachable.includes("F") && [1, -1, w, -w].some((d) => seen.has(end + d)),
    );
    min = Math.min(min, edges / 2 - q.length + 1);
    unique.add(a.replace(/[^#]/g, "."));
    assert.equal(a, dungeon(f, s).rows.join(""));
  }
  console.log(f.id, unique.size, min);
}
