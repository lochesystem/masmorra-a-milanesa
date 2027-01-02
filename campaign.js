const regionById = (id) => regions.find((r) => r.id === id),
  region = () => regionById(g.region);
const width = () => g.map.w;
const emblem = {B:"▣",J:"▣",O:"♛",R:"♥",U:"✦",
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
const labels = {B:"Baú de madeira",J:"Baú de maré",O:"Tesouro vigiado",R:"Descansar",U:"Relicário",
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
    storyRevision: 2,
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
  g.lineup = order || lesson ? null : drawBosses(g.route, g.worldSeed);
  g.memory = order ? "entrega" : "";
  enterRegion(regionById(g.route[0]));
}
function enterRegion(r) {
  const m = lesson ? lessonMap() : dungeon(r, g.worldSeed);
  Object.assign(g, {
    region: r.id,
    map: m, packed:false, opened:0, treasure:null, prizeGuard:false,
    x: 1,
    y: m.w - 2,
    d: m.rows[m.w - 3][1] === "#" ? 1 : 0,
    seen: {},
    discovered: {},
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
    bossBeaten: false,
    hint: "",
    last: false,
  });
  if (lesson) {
    g.y = 6;
    g.d = 0;
    markSeen();
    return go("walk");
  }
  applyTalents();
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
  applyTalents();
  restoreWalk();
}
function onward() {
  const r = region();
  if (!g.progress.includes(r.id)) g.progress.push(r.id);
  const next = regionById(g.route[g.route.indexOf(r.id) + 1]);
  if (next) {
    g.hp = r.boss != null ? 48 : Math.min(48, g.hp + 8);
    arrange(next);
  } else if (g.order) go("orderEnd");
  else finish(true);
}
function atGate() {
  if (g.keys < region().need) return toast(taskHint());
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
  meet([bossId()]);
}
function camp() {
  g.atRest = true;
  g.hp = Math.min(48, g.hp + 12);
  g.cooks = talent(3) ? 3 : 2;
  g.last = true;
  g.picks = [];
  go("camp");
  checkpoint("rest");
}
function campUI() {
  const r = region();
  return panel(
    "Antes do duelo",
    pic(sprite(bossId(r)), "", "height:28cqh") +
      "<h2>" +
      names[bossId(r)] +
      "</h2><p style='max-width:90cqh;margin:auto'>" +
      (bossTips[bossId(r)] || guests[bossId(r) - 24].tip) +
      "</p><p>Descanso • " +
      g.hp +
      "/48 PV · Retomada salva</p>" +
      row(
        btn("Fogão · " + g.cooks, "go('stove')", "", !g.cooks) +
          btn("Enfrentar", "boss()", "gold"),
      ),
  );
}
function afterFight() {
  if(g.prizeGuard){g.prizeGuard=false;g.encounter="regular";return visitCache("O",true)}
  if (g.encounter === "boss") g.bossBeaten = true;
  let r = region();
  if (g.order && g.encounter === "boss") return onward();
  if (g.encounter === "elite") {
    g.cleared = true;
    if (g.order) return r.boss != null ? camp() : onward();

    g.guardBonus = (g.guardBonus || 0) + (r.id === "forno" ? 2 : 0);
    if (r.id === "sal")
      g.meals.length < 3 ? g.meals.push([3, 1]) : g.bag.push(6);
    story(
      r.id +
        "Post" +
        (r.boss != null && !r.finale ? bossId(r) : ""),
      r.boss != null ? "camp" : r === regions[0] ? "fair" : "exit",
    );
  } else if (g.encounter === "boss")
    story(
      r.id + "Victory",
      r.finale ? "fry" : "exit",
    );
  else explore();
}
function exitUI() {
  return panel(
    "Passagem aberta",
    journey("exit") +
      pic("nica5", "", "height:23cqh") +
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
        btn("Preparar baralho", "onward()", "gold") +
          btn("Voltar ao mapa", "backMap()"),
      ),
  );
}
function backMap() {
  g.atRest = false;
  explore();
}
function markSeen() {
  // Ground next to the player is known. Only reveal items actually faced.
  g.discovered ??= {};
  g.seen[pos()] = 1;
  for (const [dx, dy] of dirs) g.seen[pos() + dx + dy * width()] = 1;
  const [dx, dy] = dirs[g.d];
  for (let i = 1; i <= 4; i++) {
    const x = g.x + i * dx,
      y = g.y + i * dy,
      c = tile(x, y),
      k = y * width() + x;
    g.seen[k] = 1;
    if (labels[c]) g.discovered[k] = 1;
    if (c === "#" || c === "G") break;
  }
}
function explorationHint(c,k) {
  if (c==="G") return taskHint();
  if (c==="K" && !g.done[k]) return region().goal+" à frente";
  if (!g.done[k] && "ACD".includes(c)) return "Inimigos à frente";
  if (g.keys>=region().need) return "♜ Portão · "+region().title;
  if (g.discovered[g.map.end]) return "◆ "+region().goal+" · "+g.keys+"/"+region().need;
  return "Explore os corredores · Abra o mapa para se orientar";
}
function objectiveLog() {
  if (lesson || g.order) return "";
  const r=region(), gate=g.discovered?.[g.map.end], ready=g.keys>=r.need;
  const goals=["Encontre a tia Cida na feira","Siga os canos até as caldeiras","Descubra por que o jantar continua","Procure a marmita do Chef","Investigue o recado em conserva","Abra a marmita do Chef","Procure pão para a farinha","Envie um bolinho de prova","Leve o bolinho até o Chef"];
  const tasks=["Encontre a chave de cobre","Abra o dreno","Abra as válvulas","Ligue os aquecedores","Toque os sinos","Consiga os carimbos","Resfrie a ponte de ferro","Alinhe os espelhos","Obtenha o passe de serviço"];
  const i=r.chapter-1;
  let prior="", current=goals[i];
  if (g.cleared) {
    prior="✓ "+cast[r.elite];
    current=taskHint();
  } else if (ready) {
    prior="✓ "+r.goal;
    const [dx,dy]=dirs[g.d];
    current=tile(g.x+dx,g.y+dy)==="G" ? "Enfrente "+cast[r.elite] :
      gate ? "Volte ao portão" : "Encontre o portão";
  } else if (gate || g.keys || g.map.rows.some((row,y)=>[...row].some((c,x)=>c==="K" && g.discovered[y*width()+x]))) {
    prior=gate ? "Portão trancado" : goals[i];
    current=tasks[i]+(r.need>1 ? " · "+g.keys+"/"+r.need : "");
  }
  return '<aside class="questLog" role="status"><b>◆ OBJETIVO</b>'+(prior?"<small>"+prior+"</small>":"")+current+"</aside>";
}
function taskHint() {
  if (g.cleared) return "Volte ao portão para descer";
  if (g.region === "despensa")
    return g.keys
      ? "Use a chave no portão da feira"
      : "Encontre a chave de cobre para abrir o portão da feira";
  if (g.keys >= region().need) return "Siga até o portão liberado";
  return region().goal + " · " + g.keys + "/" + region().need;
}
function collectCopper() {
  if (!g.done[pos()]) {
    g.done[pos()] = 1;
    g.keys = 1;
    cue(3, 0.6);
  }
  explore();
  const note = transient(
    "pickedKey",
    pic("object0", "") + "Chave de cobre coletada",
    1900,
  );
  note.setAttribute("role", "status");
}
function migrateStory() {
  if (g.storyRevision === 2 || g.order) return;
  const r = region();
  // Keep legal draws and completed fights. A changed live duel resumes at its rest save.
  if (["meal", "battle"].includes(g.mode) && g.encounter === "boss" &&
      (g.crew?.id ?? g.en.find(e => e.leader)?.id ?? g.en[0].id) !== bossId(r)) {
    const rest = JSON.parse(localStorage[key + "rest"] || "null");
    if (rest?.worldSeed === g.worldSeed && rest?.region === r.id && rest.mode === "camp")
      g = rest;
    else {
      g.mode = "camp";
      g.atRest = true;
    }
  }
  if (g.lineup) {
    for (const stage of regions.filter(x => x.boss != null && !x.finale))
      if (!visitingBosses.includes(g.lineup[stage.id]))
        g.lineup[stage.id] = visitingBosses.find(id => !Object.values(g.lineup).includes(id));
    g.lineup.salao = finalChef;
  }
  if (g.mode === "story") {
    if (g.seq === "salaoGuestVictory") g.seq = "salaoVictory";
    if (r.boss != null && g.seq.startsWith(r.id + "Post"))
      g.seq = r.id + "Post" + (r.finale ? "" : bossId(r));
    g.line = ["intro", "finale"].includes(g.seq) && g.memory
      ? Math.max(0, script[g.seq].findIndex(row => row[4] === g.memory)) : 0;
  }
  g.storyRevision = 2;
}
function restoreWalk() {
  migrateStory();
  if (
    g.region === "despensa" &&
    tile(g.x, g.y) === "K" &&
    !g.done[pos()] &&
    ["device", "walk"].includes(g.mode)
  )
    return collectCopper();
  if (g.mode === "walk") markSeen();
  go(g.mode);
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
        let show = g.seen[i],
          symbol =
            !show || !g.discovered?.[i] || g.done[i] ? "" : emblem[c] || "";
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
          (i === pos()
            ? '<i class="bearing" style="transform:rotate(' +
              g.d * 90 +
              'deg)"></i>'
            : symbol) +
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
      journey("map") +
        row(
          mapUI(true) +
            '<div class="col"><p>◆ ' +
            region().goal +
            " · " +
            g.keys +
            "/" +
            region().need +
            "</p><p>♜ Portão · ♨ Fogão</p><p>▲ Perigo · ! Luta</p><p>+ Suprimentos · $ Feira</p><p>★ Máquina · ▣ Baú · ♛ Guardião · ♥ Cura · ✦ Relíquia</p><small>Semente " +
            g.worldSeed +
            "</small>" +
            (lesson
              ? ""
              : "<small class=songName>♫ " +
                floorSongs[region().chapter - 1] +
                "</small>") +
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
  if (c === "K") return g.region === "despensa" ? "Pegar chave" : region().goal;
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
function ensureHall() {
  if (builtMap !== g.map) {
    resetScene();
    build();
    builtMap = g.map;
  }
}
function walk() {
  ensureHall();
  const [dx, dy] = dirs[g.d],
    k = pos() + dx + dy * width(),
    c = tile(g.x + dx, g.y + dy),
    r = region(),
    seam = isSeam(k),trap = c === "T" && !g.done[k];
  return (
    (seam ? seamArt():"")+ hands() +
    hud() + objectiveLog() +
    '<div class="navigator"><button onclick="atlas()">' +
    mapUI() +
    '</button><div class="tag">' +
    r.chapter +
    " · " +
    r.title +
    "</div>" +
    journey("hud") +
    '</div><div class="corner col" style="width:100%"><div class=tag>' +
    (seam ? "Nica · Sinto um cheiro de especiarias…" : trap
      ? 'Espere para alternar o perigo<span class="padHint"> · Y</span>'
      : !lesson && "BJORU".includes(c) && !g.done[k] ? treasureHint(c) : lesson || g.order ? taskHint() : explorationHint(c,k)) +
    "</div>" +
    row(
      btn("↶", "step(-1)", "big") +
        btn(
          seam ? "Investigar" : c === "#" ? "Parede" : describe(c, k),
          "step(0)",
          "big gold",
          c === "#" && !seam,
        ) +
        btn("↷", "step(1)", "big") +
        (trap ? btn("Esperar", "waitPulse()") : "") +
        btn("Mapa", "atlas()", "dark"),
    ) +
    "</div>"
  );
}
function landed(approach=false) {
  let k = pos(),
    c = tile(g.x, g.y);
  markSeen();
  let unsafe = danger(k);
  g.pulse++;
  if (c === "G") return atGate();
  if (!g.done[k] && g.map.ambushes?.includes(k)) {
    g.done[k] = 1;
    g.encounter = "regular";
    cue(1);
    meet(squad("C",k));
    toast("Emboscada! Eles saíram das sombras.");
    return;
  }
  if (g.done[k] || !labels[c]) return explore();
  if ("BJORU".includes(c)) return visitCache(c,false,approach);
  if (c === "K" && g.region === "despensa") return collectCopper();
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
      } else if (!unsafe && !lesson) {g.gold+=3;toast("Desarmada · +3 moedas");cue(5,.5)}
      else if (unsafe) {
        let d = region().act + 2 - (hasCharm(1)?2:0);
        g.hp = Math.max(0, g.hp - d);
        cue(1);
        toast(region().risk + " • −" + d + " PV");
        if (!g.hp) return finish(false);
      } else toast("Passou ilesa!");
      break;
    case "F":
      g.cooks = talent(3) ? 3 : 2;
      g.last = true;
      g.picks = [];
      return go("stove");
    case "$":
      return go("shop");
    case "P":
      g.slot = 0;
      g.pipes = null;
      delete g.done[k];
      return go("machine");
    default:
      g.encounter = "regular";
      return lesson ? meet([4], true) : meet(squad(c));
  }
  explore();
}
let builtMap;
function resetScene() {
  pantryFX = null;
  if (scene) {
    const cache = new Set();
    scene.traverse((o) => {
      if (o.userData.guard) cache.add(o.userData.guard);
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
function prop(c) {
  if (c === "K") return "object" + (region().chapter - 1);
  return {
    B:"coffer0",J:"coffer4",O:"coffer8",U:"coffer4",R:"f13",T: "object9",
    "+": "object10",
    G: g.keys >= region().need ? "rival" + region().elite : "object11",
    A: sprite(lesson ? 4 : squad("A")[0]),
    F: "f41",
    D: sprite(squad("D")[0]),
    C: sprite(squad("C")[0]),
    P: "f15",
    $: "f14",
  }[c];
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
    pic(prop("K"), "", "height:23cqh") +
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
