// A small, replaceable look-ahead queue. Never block input on a speculative load.
const artQueue = new Set(),
  decoding = new Map(),
  prepared = new Map();
function pumpArt() {
  while (decoding.size < 3 && artQueue.size && !document.hidden) {
    const name = artQueue.values().next().value;
    artQueue.delete(name);
    const image = new Image();
    image.fetchPriority = "low";
    image.decoding = "async";
    decoding.set(name, image);
    image.src = asset(name + ".webp");
    image
      .decode()
      .then(() => {
        prepared.set(name, image);
        if (prepared.size > 32) prepared.delete(prepared.keys().next().value);
      })
      .catch(() => {})
      .finally(() => {
        decoding.delete(name);
        pumpArt();
      });
  }
}
document.addEventListener("visibilitychange", pumpArt);
function anticipate(...names) {
  if (navigator.connection?.saveData) return;
  for (const name of names) {
    if (name && !prepared.has(name) && !decoding.has(name)) artQueue.add(name);
  }
  pumpArt();
}
function nextHall(r) {
  anticipate(
    ...Array.from({ length: 6 }, (_, n) => "hall" + (r.chapter - 1) + "-" + n),
    "a6",
    "a8",
    g.tool || g.skin ? "tool" + (g.skin || g.tool) : "pan1",
  );
}
function encounterArt(ids) {
  const team = [...new Set(ids)];
  anticipate(
    ...team.map(sprite),
    "pan0",
    ...g.deck.map((i) => "c" + i),
    "slash",
    "blast",
    "b8",
  );
  for (const id of team) {
    anticipate(
      ...(id < 6
        ? ["ouch" + id, "b" + id, id < 2 ? "b" + (6 + id) : null]
        : ["hurt" + id, "strike" + id]),
    );
    const j = roster.indexOf(id);
    if (j >= 0) anticipate("cast" + j, "rage" + j, "vortex");
  }
}
function aheadArt() {
  const [dx, dy] = dirs[g.d];
  for (let n = 1; n <= 4; n++) {
    const x = g.x + dx * n,
      y = g.y + dy * n,
      c = tile(x, y),
      k = y * width() + x;
    if (c === "#") break;
    if (g.done[k]) continue;
    if (["A", "D", "C"].includes(c)) {
      encounterArt(lesson ? [4] : squad(c, k));
      break;
    }
    if (["B", "J", "O", "U"].includes(c)) {
      const start = c === "B" ? 0 : c === "O" ? 8 : 4;
      anticipate(...[1, 2, 3].map((i) => "coffer" + (start + i)), "vortex");
      break;
    }
    if (c === "G") {
      if (g.keys >= region().need) encounterArt([region().elite + 6]);
      break;
    }
    if (c === "F") anticipate("kitchen", ...g.bag.map(ingredientArt));
    if (c === "P") anticipate("engine");
    if (c === "$") anticipate("fair");
  }
}
let lastTeam;
function prepareScene(from) {
  if (from !== mode) artQueue.clear();
  if (mode === "walk") {
    aheadArt();
    if (lesson) encounterArt([4]);
  }
  if (mode === "arrange") nextHall(regionById(g.destination));
  if (mode === "story") {
    for (const [sceneId, , , portrait] of script[g.seq].slice(
      g.line + 1,
      g.line + 6,
    )) {
      anticipate(
        sceneId,
        !["scene0", "scene2", "scene3"].includes(sceneId) && portrait,
      );
    }
    if (g.seq === "intro") nextHall(region());
  }
  if (mode === "training") nextHall(region());
  if (mode === "stove")
    anticipate(...g.meals.map(([i]) => "f" + recipes[i][2]));
  if (mode === "camp") {
    const id = bossId();
    encounterArt([id, ...(brigades[id] || []).map((member) => member[0])]);
  }
  if (
    (mode === "battle" || mode === "meal") &&
    (lastTeam !== g.en || from !== mode)
  ) {
    lastTeam = g.en;
    encounterArt(g.en.map((e) => e.id));
  }
  if (mode === "stash" && g.treasure.guard) encounterArt([g.treasure.id]);
  if (mode === "stash" && !g.treasure.open)
    for (const [type, id] of g.treasure.offers || []) {
      if (type === "pan") anticipate("tool" + id, "vortex");
      if (type === "card") anticipate("c" + id);
      if (type === "charm") anticipate("c" + charms[id][1]);
      if (type === "part") anticipate(ingredientArt(id));
    }
}
// The worker only serves versioned game illustrations. HTML and scripts stay live.
if (
  location.protocol === "https:" &&
  "serviceWorker" in navigator &&
  !window.assets
)
  window.addEventListener(
    "load",
    () => navigator.serviceWorker.register("./art-cache.js").catch(() => {}),
    { once: true },
  );
