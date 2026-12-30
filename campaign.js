const regionById = (id) => regions.find((r) => r.id === id),
  region = () => regionById(g.region);
const width = () => g.map.w;
const emblem = {
  K: "◆",
  G: "♜",
  T: "▲",
  A: "!",
  C: "!",
  D: "!",
  F: "♨",
  P: "★",
  $: "$",
  "+": "+",
};
const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
const pos = () => g.y * width() + g.x,
  tile = (x, y) => g.map.rows[y]?.[x] || "#";
const labels = {
  K: "Objetivo",
  G: "Portão",
  T: "Armadilha",
  A: "Combate",
  D: "Combate",
  C: "Combate",
  F: "Fogão",
  P: "Máquina",
  $: "Feira",
  "+": "Suprimentos",
};
const clearedKey = "milanesa.completed";
function campaignStart(order) {
  Object.assign(g, {
    version: 2,
    worldSeed: g.seed,
    parries: 0,
    returns: 0,
    storyLog: [],
    memory: "",
    progress: [],
  });
  g.order = order?.id || null;
  g.route =
    order?.route ||
    regions.slice(0, regions.findIndex((r) => r.finale) + 1).map((r) => r.id);
  g.memory = order ? "entrega" : "";
  enterRegion(regionById(g.route[0]));
}
function enterRegion(r) {
  const m = dungeon(r, g.worldSeed);
  Object.assign(g, {
    region: r.id,
    map: m,
    x: 1,
    y: m.w - 2,
    d: m.rows[m.w - 3][1] === "#" ? 1 : 0,
    seen: {},
    done: {},
    safe: false,
    pulse: 0,
    keys: 0,
    encounter: "regular",
    boss: false,
    atRest: false,
    guard: 0,
    crust: 0,
    cleared: false,
    hint: "",
    last: false,
  });
  markSeen();
  if (g.order && !g.progress.length) go("orderIntro");
  else if (!g.order && r === regions[0]) story("intro", "training");
  else go("walk");
  checkpoint("floor");
}
function checkpoint(slot) {
  localStorage[key + slot] = JSON.stringify(g);
}
function retry(slot) {
  g = JSON.parse(localStorage[key + slot]);
  go(g.mode);
}
function onward() {
  const r = region();
  if (!g.progress.includes(r.id)) g.progress.push(r.id);
  const next = regionById(g.route[g.route.indexOf(r.id) + 1]);
  if (next) {
    g.hp = r.boss != null ? 48 : Math.min(48, g.hp + 8);
    enterRegion(next);
  } else if (g.order) go("orderEnd");
  else finish(true);
}
function atGate() {
  if (g.keys < region().need) return toast("Falta concluir • " + region().goal);
  if (g.cleared) return onward();
  if (g.order) return elite();
  story(g.region + "Pre", "elite");
}
function elite() {
  g.encounter = "elite";
  meet([region().elite + 6]);
}
function boss() {
  g.encounter = "boss";
  meet([region().boss + 6]);
}
function camp() {
  g.atRest = true;
  g.hp = Math.min(48, g.hp + 12);
  g.cooks = 2;
  g.last = true;
  g.picks = [];
  go("camp");
  checkpoint("rest");
}
function campUI() {
  const r = region();
  return panel(
    "Antes do duelo",
    pic("rival" + r.boss, "", "height:28cqh") +
      "<h2>" +
      cast[r.boss] +
      "</h2><p>Descanso • " +
      g.hp +
      "/48 PV · Retomada salva</p>" +
      row(
        btn("Fogão · " + g.cooks, "go('stove')", "", !g.cooks) +
          btn("Enfrentar", "boss()", "gold"),
      ),
  );
}
function afterFight() {
  let r = region();
  if (g.order && g.encounter === "boss") return onward();
  if (g.encounter === "elite") {
    g.cleared = true;
    if (g.order) return r.boss != null ? camp() : onward();
    if (r.id === "gelo") g.trim = true;
    g.guardBonus = (g.guardBonus || 0) + (r.id === "forno" ? 2 : 0);
    if (r.id === "sal")
      g.meals.length < 3 ? g.meals.push([3, 1]) : g.bag.push(6);
    story(
      r.id + "Post",
      r.boss != null ? "camp" : r === regions[0] ? "fair" : "exit",
    );
  } else if (g.encounter === "boss")
    story(r.id + "Victory", r.finale ? "fry" : "exit");
  else explore();
}
function exitUI() {
  return panel(
    "Passagem aberta",
    pic("nica5", "", "height:26cqh") +
      "<h2>" +
      region().title +
      "</h2><p>" +
      g.hp +
      "/48 PV · " +
      g.gold +
      " moedas · " +
      g.parries +
      " aparos</p>" +
      row(
        (g.trim ? btn("Remover carta", "trimDeck()") : "") +
          btn("Próximo andar", "onward()", "gold") +
          btn("Voltar ao mapa", "backMap()"),
      ),
  );
}
function trimDeck() {
  pop(
    panel(
      "Remover uma carta",
      row(
        [...new Set(g.deck)]
          .map((i) =>
            btn(
              cards[i][0],
              "g.deck.splice(g.deck.indexOf(" +
                i +
                "),1);g.trim=false;closePop();go('exit')",
            ),
          )
          .join(""),
        "wrap",
      ) + btn("Voltar", "closePop()"),
    ),
  );
}
function backMap() {
  g.atRest = false;
  explore();
}
function markSeen() {
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      let x = g.x + dx,
        y = g.y + dy;
      if (
        x >= 0 &&
        x < width() &&
        y >= 0 &&
        y < width() &&
        Math.abs(dx) + Math.abs(dy) <= 3
      )
        g.seen[y * width() + x] = 1;
    }
}
function mapUI(big = false) {
  let w = width();
  return (
    '<div class="chart ' +
    (big ? "atlas" : "") +
    '" style="--w:' +
    w +
    '">' +
    g.map.rows
      .join("")
      .split("")
      .map((c, i) => {
        let show = g.seen[i] || c === "G" || c === "K" || c === "F",
          symbol = !show || g.done[i] ? "" : emblem[c] || "";
        return (
          '<span class="' +
          (i === pos()
            ? "you"
            : !show
              ? "fog"
              : c === "#"
                ? "stone"
                : symbol
                  ? "spot"
                  : "path") +
          '">' +
          (i === pos() ? "▲▶▼◀"[g.d] : symbol) +
          "</span>"
        );
      })
      .join("") +
    "</div>"
  );
}
function atlas() {
  pop(
    panel(
      region().title,
      row(
        mapUI(true) +
          '<div class="col"><p>◆ ' +
          region().goal +
          " · " +
          g.keys +
          "/" +
          region().need +
          "</p><p>♜ Portão · ♨ Fogão</p><p>▲ Perigo · ! Luta</p><p>+ Suprimentos · $ Feira</p><p>★ Máquina de sobras</p><small>Semente " +
          g.worldSeed +
          "</small>" +
          btn("Voltar", "closePop()") +
          "</div>",
      ),
    ),
  );
}
function describe(c, k) {
  if (c === "G")
    return g.cleared
      ? "Descer"
      : g.keys < region().need
        ? "Portão trancado"
        : cast[region().elite];
  if (g.done[k]) return "Avançar";
  if (c === "K") return region().goal;
  if (c === "T") return region().risk + (danger(k) ? " • PERIGO" : " • Livre");
  return labels[c] || "Avançar";
}
function danger(k) {
  return !g.safe && (k + g.pulse) % 2 === 0;
}
function waitPulse() {
  if (mode !== "walk" || moving || modal) return;
  g.pulse++;
  sound(220);
  go("walk");
}
function walk() {
  if (builtMap !== g.map) {
    resetScene();
    build();
    builtMap = g.map;
  }
  const [dx, dy] = dirs[g.d],
    k = pos() + dx + dy * width(),
    c = tile(g.x + dx, g.y + dy),
    r = region(),
    trap = c === "T" && !g.done[k];
  return (
    hands() +
    hud() +
    '<div class="navigator"><button onclick="atlas()">' +
    mapUI() +
    '</button><div class="tag">' +
    r.chapter +
    " · " +
    r.title +
    '</div></div><div class="corner col" style="width:100%"><div class=tag>' +
    (trap
      ? "Espere para alternar o perigo · Y"
      : g.keys < r.need
        ? r.goal + " · " + g.keys + "/" + r.need + "   ◆  →  ♜"
        : g.cleared
          ? "Volte ao portão para descer"
          : "Portão liberado • ♜") +
    "</div>" +
    row(
      btn("↶", "step(-1)", "big") +
        btn(
          c === "#" ? "Parede" : describe(c, k),
          "step(0)",
          "big gold",
          c === "#",
        ) +
        btn("↷", "step(1)", "big") +
        (trap ? btn("Esperar", "waitPulse()") : "") +
        btn("Mapa", "atlas()", "dark"),
    ) +
    "</div>"
  );
}
function landed() {
  let k = pos(),
    c = tile(g.x, g.y);
  markSeen();
  let unsafe = danger(k);
  g.pulse++;
  if (c === "G") return atGate();
  if (g.done[k] || !labels[c]) return explore();
  g.done[k] = 1;
  switch (c) {
    case "K":
      return startDevice();
    case "+":
      g.gold += 3;
      g.hp = Math.min(48, g.hp + 4);
      g.bag.push(Math.floor(rand() * 5));
      toast("Suprimentos • +3 moedas e até 4 PV");
      break;
    case "T":
      if (!g.learned) {
        g.learned = true;
        toast("Treino • use Esperar antes do perigo");
      } else if (unsafe) {
        let d = region().act + 2;
        g.hp = Math.max(0, g.hp - d);
        cue(1);
        toast(region().risk + " • −" + d + " PV");
        if (!g.hp) return finish(false);
      } else toast("Passou ilesa!");
      break;
    case "F":
      g.cooks = 2;
      g.last = true;
      g.picks = [];
      return go("stove");
    case "$":
      return go("shop");
    case "P":
      g.slot = 0;
      g.entry = 2;
      return go("machine");
    default:
      g.encounter = "regular";
      return meet({ A: [0, 1], D: [2, 0], C: [3, 4] }[c]);
  }
  explore();
}
let builtMap;
function resetScene() {
  if (scene) {
    const cache = new Set();
    scene.traverse((o) => {
      if (o.geometry) cache.add(o.geometry);
      if (o.material) {
        cache.add(o.material);
        if (o.material.map) cache.add(o.material.map);
      }
    });
    cache.forEach((x) => x.dispose());
  }
  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }
  renderer = scene = cam = null;
}
function marker(c) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext("2d");
  ctx.beginPath();
  ctx.arc(80, 80, 67, 0, 7);
  ctx.fillStyle = c === "T" ? "#a42821" : "#391932";
  ctx.fill();
  ctx.strokeStyle = "#ffdb72";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#fff0ba";
  ctx.font = "bold 82px serif";
  ctx.textAlign = "center";
  ctx.fillText(c === "K" ? "◆" : emblem[c], 80, 108);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Standalone commissions can be extended without replaying Cida's rescue.
const orders = [
  {
    id: "brasa",
    title: "Sopa de viagem",
    route: ["sal", "vapor"],
    intro:
      "Nicota, o pessoal da estação pediu sopa. Leva a Duquesa junto, que o trem atrasa.",
    end: "A sopa chegou quente. A Duquesa apitou e o trem saiu sem o maquinista.",
  },
  {
    id: "papel",
    title: "Café com firma reconhecida",
    route: ["vidro", "cartorio"],
    intro:
      "O Doutor pediu um café sem açúcar. Disse que traz a autorização depois.",
    end: "Ele assinou o pires. Já é um começo.",
  },
  {
    id: "cais",
    title: "Entrega no cais",
    route: ["forno", "galeria"],
    intro:
      "Leva pão pro pessoal do cais. Se o barco apitar, não responde. Ele é carente.",
    end: "Veio um bilhete enrolado numa âncora. “Precisamos de uma cozinheira a bordo. O capitão comeu a bússola.”",
  },
];
function orderBoard() {
  const history = JSON.parse(localStorage.ordersDone || "[]");
  pop(
    panel(
      "Encomendas da Cida",
      "<p>Depois do jantar, a feira voltou a abrir por vontade própria.<br>Cada entrega usa mapas novos e tem seu próprio final.</p>" +
        orders
          .map((o, i) =>
            btn(
              (history.includes(o.id) ? "✓ " : "") + o.title,
              "takeOrder(" + i + ")",
              "gold",
            ),
          )
          .join("") +
        (localStorage.orderSave
          ? btn("Retomar entrega", "resumeOrder()")
          : "") +
        btn("Voltar", "closePop()", "dark"),
    ),
  );
}
function takeOrder(i, confirmed = false) {
  if (localStorage.orderSave && !confirmed)
    return pop(
      panel(
        "Trocar a entrega em andamento?",
        row(
          btn("Voltar", "orderBoard()") +
            btn("Trocar", "takeOrder(" + i + ",true)", "red"),
        ),
      ),
    );
  closePop();
  begin(orders[i]);
}
function resumeOrder() {
  closePop();
  key = "orderSave";
  resumeRun();
}
function orderScene(end) {
  let o = orders.find((o) => o.id === g.order);
  return (
    '<div class="fill narrative" style="background-image:url(' +
    asset("fair.webp") +
    ')">' +
    pic("seller" + (end ? 4 : 0), "speaker") +
    '<section class="words"><h2>' +
    o.title +
    "</h2><div>" +
    (end ? o.end : o.intro) +
    "</div>" +
    row(
      end
        ? btn("Fechar entrega", "closeOrder()", "gold")
        : btn("Pegar a estrada", "explore()", "gold"),
    ) +
    "</section></div>"
  );
}
function closeOrder() {
  localStorage.ordersDone = JSON.stringify([
    ...new Set([...JSON.parse(localStorage.ordersDone || "[]"), g.order]),
  ]);
  localStorage.removeItem(key);
  home();
}
const devices = {
  despensa: [
    "Chave de cobre",
    "Retire a chave do molho. A de latão fica com o sargento.",
    ["Cobre", "Latão", "Ferro"],
  ],
  sal: [
    "Dreno coberto de sal",
    "Abra as comportas da esquerda para a direita.",
    ["Entrada", "Canal", "Saída"],
  ],
  vapor: [
    "Caldeira pressurizada",
    "Esvazie a válvula na ordem indicada.",
    ["Vapor", "Água", "Ar"],
  ],
  gelo: [
    "Tranca congelada",
    "Aqueça o cadeado aos poucos.",
    ["Brasa", "Chama", "Fogo alto"],
  ],
  vidro: [
    "Partitura em conserva",
    "Toque a sequência gravada no vidro.",
    ["Dó", "Mi", "Sol"],
  ],
  cartorio: [
    "Guichê do almoço",
    "Escolha o carimbo que aparece no documento.",
    ["Pago", "Recebido", "Aprovado"],
  ],
  forno: [
    "Ponte de ferro",
    "Resfrie as placas ou pague pelo desvio.",
    ["Água", "Ar", "Água fria"],
  ],
  galeria: [
    "Passa-pratos",
    "Alinhe os espelhos seguindo o reflexo.",
    ["Esquerda", "Centro", "Direita"],
  ],
  salao: [
    "Entrega reservada",
    "A quem se destina a marmita?",
    ["Ao Chef", "Ao fiscal", "À Duquesa"],
  ],
};
function panelDevice() {
  const [title, hint, choices] = devices[g.region] || [
    region().goal,
    "Acione a alavanca.",
    ["Abrir"],
  ];
  const code = g.code;
  const sequence =
    code.length > 1
      ? "<h2>" +
        code.map((i, j) => (j < g.sequence ? "✓" : choices[i])).join(" → ") +
        "</h2>"
      : g.region === "cartorio"
        ? "<h2>" + choices[code[0]] + "</h2>"
        : "";
  return panel(
    title,
    pic("nica4", "", "height:23cqh") +
      "<p>" +
      hint +
      "</p>" +
      sequence +
      row(
        choices
          .map((x, i) => btn(x, "pressDevice(" + i + ")", "gold"))
          .join(""),
      ) +
      row(
        (g.region === "forno"
          ? btn(
              "Desvio • 3 moedas",
              "g.gold-=3;completeDevice()",
              "dark",
              g.gold < 3,
            )
          : "") + btn("Voltar", "explore()", "dark"),
      ),
  );
}
function startDevice() {
  delete g.done[pos()];
  let r = rng(g.worldSeed ^ pos()),
    random = () => Math.floor(r() * 3);
  g.code = {
    sal: [0, 1, 2],
    vapor: [random(), random(), random()],
    gelo: [0, 1, 2],
    vidro: [random(), random(), random(), random()],
    cartorio: [random()],
    forno: [0, 1, 2],
    galeria: [random(), 1, random()],
  }[g.region] || [0];
  g.sequence = 0;
  go("device");
}
function pressDevice(i) {
  if (mode !== "device") return;
  if (i !== g.code[g.sequence]) {
    g.sequence = 0;
    toast("Tente de novo");
    cue(2, 0.3);
    return go("device");
  }
  sound([460, 570, 690][i], 0.2, [460, 570, 690][i]);
  if (++g.sequence === g.code.length) completeDevice();
  else go("device");
}
function completeDevice() {
  if (mode !== "device" || g.done[pos()]) return;
  g.done[pos()] = 1;
  g.keys++;
  cue(3, 0.6);
  toast(region().goal + " • " + g.keys + "/" + region().need);
  if (g.region === "forno") g.safe = true;
  explore();
}
