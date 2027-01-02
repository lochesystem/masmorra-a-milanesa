// Each region owns its stable key, mechanics, palette and encounter references.
const regions = [
  ["despensa", "Despensa Municipal", "Chave de cobre", "Latas", 0xffd39e, 0, 1],
  ["sal", "Salinas de Baixo", "Dreno", "Jato de sal", 0x80ffff, 1, 1],
  ["vapor", "Caldeiras do Apito", "Válvulas", "Vapor", 0xff8455, 2, 2, 3],
  ["gelo", "Câmara dos Frios", "Aquecedores", "Gelo", 0x86baff, 4, 2],
  ["vidro", "Conservatório de Conservas", "Sinos", "Piso oco", 0xa2ef89, 5, 2],
  ["cartorio", "Cartório do Quilo", "Carimbos", "Esteira", 0xffd479, 6, 2, 7],
  ["forno", "Fornos de Lastro", "Registro", "Brasas", 0xff6346, 8, 1],
  ["galeria", "Galeria dos Passa-Pratos", "Janelas", "Bandeja", 0xe5a2ff, 9, 2],
  [
    "salao",
    "Salão do Último Pedido",
    "Passe de serviço",
    "Sino",
    0xffec9a,
    10,
    1,
    11,
  ],
].map(([id, title, goal, risk, tint, elite, need, boss], n) => ({
  id,
  title,
  goal,
  risk,
  tint,
  elite,
  need,
  boss,
  finale: id === "salao",
  act: Math.floor(n / 3),
  chapter: n + 1,
}));
const cast = [
  "Sargento Saca-Rolha",
  "Dona Salmoura",
  "Capitão Chaleira",
  "Duquesa da Pressão",
  "Patinador de Presunto",
  "Maestro Picles",
  "Fiscal Balança",
  "Doutor Carimbo",
  "Cavaleiro Crostão",
  "Madame Campânula",
  "Mordomo Réchaud",
  "Chef Mil-Folhas",
];
function rng(s) {
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function dungeon(region, seed) {
  const w = 19 + Math.min(region.act, 2) * 4,
    r = rng(seed ^ Math.imul(region.chapter, 317723)),
    pick = (a) => a[Math.floor(r() * a.length)];
  const grid = Array(w * w).fill("#"),
    start = (w - 2) * w + 1,
    near = [-w, 1, w, -1],
    inside = (i) => i > w && i < w * (w - 1) && i % w > 0 && i % w < w - 1;
  const stack = [start];
  grid[start] = ".";
  while (stack.length) {
    let i = r() < 0.24 ? pick(stack) : stack.at(-1);
    let a = near.filter(
      (d) =>
        inside(i + 2 * d) &&
        grid[i + 2 * d] === "#" &&
        Math.abs(((i + 2 * d) % w) - (i % w)) <= 2,
    );
    if (!a.length) {
      stack.splice(stack.indexOf(i), 1);
      continue;
    }
    let d = pick(a);
    grid[i + d] = grid[i + 2 * d] = ".";
    stack.push(i + 2 * d);
  }
  // Braid dead ends and introduce extra loops.
  const empty = () => grid.flatMap((c, i) => (c === "." ? [i] : []));
  const adj = (i) => near.map((d) => i + d).filter((k) => grid[k] !== "#");
  for (let i of empty())
    if (adj(i).length === 1 && r() < 0.8) {
      let d = pick(
        near.filter(
          (d) =>
            inside(i + d) && grid[i + d] === "#" && grid[i + 2 * d] === ".",
        ),
      );
      if (d) grid[i + d] = ".";
    }
  let walls = grid.flatMap((c, i) =>
    inside(i) &&
    c === "#" &&
    ((grid[i - 1] === "." && grid[i + 1] === ".") ||
      (grid[i - w] === "." && grid[i + w] === "."))
      ? [i]
      : [],
  );
  for (let n = 0; n < w - 8 && walls.length; n++)
    grid[walls.splice(Math.floor(r() * walls.length), 1)[0]] = ".";
  let q = [start],
    dist = { [start]: 0 },
    parent = {};
  for (let i of q)
    for (let k of adj(i))
      if (dist[k] == null) {
        dist[k] = dist[i] + 1;
        parent[k] = i;
        q.push(k);
      }
  let end = q.at(-1),
    path = [end];
  while (path[0] !== start) path.unshift(parent[path[0]]);
  let L = path.length;
  // Door unlocks the arena itself, even when a loop reaches its other side.
  grid[end] = "G";
  grid[start] = "S";
  for (let [pct, code] of [
    [0.16, "A"],
    [0.42, "D"],
    [0.83, "F"],
    [0.6, region.act ? "C" : "P"],
  ])
    grid[path[Math.floor(L * pct)]] = code;
  let free = () => empty().filter((i) => dist[i] > 2);
  let other = free().filter((i) => !path.includes(i) && i !== end);
  for (let n = 0; n < region.need; n++) {
    let a = other.filter(
      (i) => grid[i] === "." && dist[i] > L * 0.25 && adj(i).length === 1,
    );
    let i =
      pick(a.length ? a : other.filter((i) => grid[i] === ".")) ?? pick(free());
    grid[i] = "K";
  }
  for (let code of [
    "$",
    "P",
    "F",
    "A",
    "D",
    "+",
    "+",
    "+",
    "T",
    "T",
    "T",
    ...Array(region.act + 1).fill("T"),
  ]) {
    let i = pick(free());
    grid[i] = code === "$" && region.chapter === 1 ? "+" : code;
  }
  // Give side paths priority. Keep the gate, devices and critical path intact.
  const ends = other.filter(i => grid[i] === "." && adj(i).length === 1);
  const roll = r();
  const special = roll < .08 ? ["O"] : roll < .38 ? ["J"] : [];
  for (const code of [...special,"R","B","B","B","U"]) {
    const candidates = ends.filter(i=>grid[i]===".");
    const side = other.filter(i=>grid[i]===".");
    const i=pick(candidates.length ? candidates : side.length ? side : free());
    if (i != null) grid[i]=code;
  }
  // Concealed encounters are plain corridors until the player steps inside.
  const candidates = free().filter(i => dist[i] >= 7 && adj(i).length >= 2 &&
    adj(i).every(k => grid[k] === "."));
  const ambushes = [];
  for (let n=0; n<2+region.act && candidates.length; n++) {
    const k = pick(candidates);
    ambushes.push(k);
    for (let j=candidates.length-1; j>=0; j--) {
      const i=candidates[j];
      if (Math.abs(i%w-k%w)+Math.abs(Math.floor(i/w)-Math.floor(k/w))<6) candidates.splice(j,1);
    }
  }
  for (let i of empty()) if (adj(i).length === 1) grid[i] = "+";
  grid[start] = ".";
  const seams=walls.filter(i=>grid[i]==="#" && adj(i).length>=2 && !adj(i).includes(end))
    .sort((a,b)=>Math.abs(dist[adj(b)[0]]-dist[adj(b)[1]])-Math.abs(dist[adj(a)[0]]-dist[adj(a)[1]]));
  return {
    ambushes,
    seams:seams.slice(0,2),
    w,
    start,
    end,
    rows: Array.from({ length: w }, (_, y) =>
      grid.slice(w * y, w * y + w).join(""),
    ),
    version: 2,
  };
}
if (typeof module !== "undefined") module.exports = { regions, dungeon };
