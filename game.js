if (window.assets)
  for (let [k, data] of Object.entries(window.assets)) {
    let [header, payload] = data.split(","),
      bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
    window.assets[k] = URL.createObjectURL(
      new Blob([bytes], { type: header.slice(5, -7) }),
    );
  }
const $ = (s) => document.querySelector(s),
  ui = $("#ui"),
  pause = $("#pause"),
  stage = $("#stage"),
  fx = $("#fx"),
  asset = (x) =>
    window.assets?.[x] ||
    (/^c[0-9]+[.]webp$/.test(x)
      ? x + "?v=013"
      : x.endsWith(".webp")
        ? x + "?v=028"
        : x),
  pic = (x, c = "icon", s = "") =>
    '<img draggable=false class="' +
    c +
    '" style="' +
    s +
    '" src="' +
    asset(x + ".webp") +
    '">',
  btn = (t, a, c = "", dis = false) =>
    '<button class="' +
    c +
    '" ' +
    (dis ? "disabled" : "") +
    ' onclick="' +
    a +
    '">' +
    t +
    "</button>",
  row = (s, c = "") => '<div class="row ' + c + '">' + s + "</div>",
  panel = (t, s) =>
    '<div class="veil"><section class="col paper"><h1>' +
    t +
    "</h1>" +
    s +
    "</section></div>",
  bar = (x, y) =>
    '<span class=hp><i style="width:' + (100 * x) / y + '%"></i></span>',
  opt = JSON.parse(
    localStorage.milOpt || '{"music":55,"sfx":60,"slow":false,"auto":false}',
  ),
  campaignKey = "milanesa.campaign.v2";
opt.voice ??= 65;
let key = campaignKey;
let g,
  cur = -1,
  ac,
  modal = "",
  sel = -1,
  idx = 0,
  padMode = false,
  started = false,
  mini = null,
  moving = null,
  locked = false,
  aim = 4,
  renderer,
  cam,
  scene,
  lamp,
  mode = "home",
  last = 0;
const tracks = Array.from({ length: 6 + floorSongs.length }, (_, i) => {
  if (i === 2 || i === 4) return new DuelTrack(i);
  const a = new Audio();
  a.preload = i === 0 ? "auto" : "none";
  a.src = asset((i >= 6 ? "floor" + (i - 6) : i) + ".mp3");
  if (i >= 6)
    a.onerror = () => {
      if (cur === i) music(1);
    };
  a.loop = i != 5;
  a.volume = 0;
  return a;
});
function music(i) {
  if ($("#studio")) return;
  if (i < 0 || !tracks[i] || tracks[i].error) i = 1;
  if (cur == 5 && i == 5 && tracks[5].ended) return;
  if (cur != i) {
    cur = i;
    if (i == 5) tracks[i].currentTime = 0;
  }
  if (started && !document.hidden && tracks[i].paused)
    tracks[i].play().catch(() => {});
}
function unlock() {
  if (!ac) {
    ac = new AudioContext();
    loadVoice();
  }
  if (ac.state == "suspended") ac.resume();
  started = true;
  syncHearing();
  music(cur < 0 ? 0 : cur);
}
function sound(f = 600, t = 0.1, end = f * 0.65, type = "sine") {
  if (!ac || !opt.sfx) return;
  let o = ac.createOscillator(),
    a = ac.createGain(),
    n = ac.currentTime;
  o.type = type;
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(end, n + t);
  a.gain.value = 0.002 * opt.sfx;
  a.gain.exponentialRampToValueAtTime(0.0001, n + t);
  o.connect(a).connect(ac.destination);
  o.start();
  o.stop(n + t);
}
let fullPending = false,
  autoFull = true;
async function full(manual = true) {
  if (fullPending) return;
  if (!manual && (!autoFull || document.fullscreenElement)) return;
  fullPending = true;
  try {
    if (document.fullscreenElement) {
      autoFull = false;
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
      autoFull = false;
      try {
        await screen.orientation?.lock?.("landscape");
      } catch {}
    }
  } catch {
    if (manual) toast("O navegador não liberou a tela cheia.");
  } finally {
    fullPending = false;
  }
}
document.addEventListener("fullscreenchange", () => {
  const b = pause.querySelector('button[onclick="full()"]');
  if (b)
    b.textContent = document.fullscreenElement
      ? "Sair da tela cheia"
      : "Tela cheia";
});

function toast(t, x = 50) {
  let d = document.createElement("div");
  d.className = "float";
  d.style.left = x + "%";
  d.innerText = t;
  fx.append(d);
  setTimeout(() => d.remove(), 1000);
}
function store() {
  if (lesson) return;
  localStorage[key] = JSON.stringify(g);
}
const gear = () => btn("Opções", "settings()", "dark");
function hud() {
  return (
    "<div class=top>" +
    pic(
      "a8",
      "icon",
      "border-radius:50%;background:#ffe4ad;box-shadow:0 0 0 .4cqh " +
        (g.crust ? "gold" : "#301323"),
    ) +
    '<span class="tag red">♥ ' +
    g.hp +
    "/48" +
    bar(g.hp, 48) +
    "</span><span class=tag>" +
    (mode == "battle"
      ? "Guarda " + g.guard + (g.crust ? " • Crosta " + g.crust : "")
      : "$ " + g.gold + " · " + g.meals.length + "/3 pratos") +
    "</span><div class=end></div>" +
    (mode==="walk"&&!lesson?btn(pic(g.tool?"tool"+g.tool:"pan1","","height:4cqh;vertical-align:middle")+" Build","loadout()","dark rackBtn"):"") +
    (mode === "walk"
      ? btn("Treinar", "g.rehearse=mode;go('training')", "dark")
      : "") +
    btn("Caderno", "book()", "dark") +
    gear() +
    "</div>"
  );
}
function burst(x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    let d = document.createElement("i");
    let a = Math.random() * 6.28,
      r = 30 + Math.random() * 96;
    d.style.cssText =
      "position:absolute;left:" +
      x +
      "px;top:" +
      y +
      "px;width:.9cqh;height:1.3cqh;background:" +
      (i % 2 ? "#fff6d5" : "#ffb649") +
      ";border-radius:40%";
    fx.append(d);
    d.animate(
      [
        { opacity: 1 },
        {
          transform:
            "translate(" +
            Math.cos(a) * r +
            "px," +
            (Math.sin(a) * r - 18) +
            "px) rotate(190deg)",
          opacity: 0,
        },
      ],
      { duration: 420 + Math.random() * 280 },
    ).onfinish = () => d.remove();
  }
}
function embers() {
  return (
    '<div class="embers" aria-hidden="true">' +
    Array.from(
      { length: 22 },
      (_, i) =>
        '<i style="left:' +
        ((i * 43) % 99) +
        "%;bottom:" +
        ((i * 11) % 56) +
        "%;animation-delay:-" +
        i * 0.67 +
        "s;animation-duration:" +
        (4 + (i % 5)) +
        's"></i>',
    ).join("") +
    "</div>"
  );
}
function home() {
  hush();
  reading = null;
  autoRead = false;
  key = campaignKey;
  if (mode === "cooking") samples[4].pause();
  mode = "home";
  artQueue.clear();
  clearNicaFX();
  syncHearing();
  tuneLight();
  syncThumb();
  mini = moving = null;
  if (renderer) renderer.domElement.hidden = true;
  music(0);
  const saved = !!localStorage[key];
  ui.innerHTML =
    '<main class="fill welcome"><div class="fill cover" style="background-image:url(' +
    asset("title.webp") +
    ')"></div>' +
    menuStage() +
    embers() +
    '<nav><div class="row">' +
    (saved
      ? btn("Continuar", "resumeRun()", "mainPlay") +
        btn("Novo jogo", "newRun()", "otherPlay")
      : btn("Jogar", "newRun()", "mainPlay")) +
    '</div><div class="row subMenu">' +
    (localStorage[clearedKey]
      ? btn("Encomendas", "orderBoard()", "dark")
      : "") +
    btn("Talentos","skillTree()","dark") +
    portalButton() +
    btn("Opções", "settings()", "dark") +
    btn("Como jogar", "help()", "dark") +
    "</div></nav></main>";
  focusAt(0);
}

function pop(s) {
  hush();
  if (mode === "cooking") samples[4].pause();
  if (!modal) returnFocus = controls()[idx];
  modal = s;
  syncThumb();
  pause.hidden = false;
  pause.innerHTML = s;
  focusAt(0);
}
function closePop() {
  if (mode === "cooking" && mini && !mini.cut && opt.sfx)
    samples[4].play().catch(() => {});
  modal = "";
  syncThumb();
  pause.hidden = true;
  pause.innerHTML = "";
  focusAt(controls().indexOf(returnFocus));
  returnFocus = null;
}
function help() {
  pop(
    panel(
      "Receita de aventura",
      "<p>Escolha a carta e depois o alvo. Dano exato rende um ingrediente especial.<br>O número acima de cada bicho indica a próxima ação. Defenda-se!<br>Na despensa, siga o mapa e cozinhe antes do chef.</p><p>Analógico na tela • segure para avançar ou recuar. Mova para o lado para girar 90°. Solte e empurre de novo para interagir.</p><p>GameSir • direcional ou analógico para navegar · A confirma · B volta<br>Y encerra o turno · gatilhos miram · Start pausa · X tela cheia<br>Teclado • setas, Enter, Esc, T e F. Na cozinha e no aparo, use Espaço ou A. Na exploração, Select abre o mapa, Y espera e RT treina o aparo.</p>" +
        row(
          (mode === "home"
            ? btn("Aprender com a Nica", "startLesson(false)", "gold")
            : "") + btn("Entendi", "closePop()"),
        ),
    ),
  );
}
function settings() {
  if (locked || moving) return;
  pop(
    panel(
      "Opções",
      ["music", "sfx", "voice"]
        .map((k, i) =>
          row(
            ["Música", "Efeitos", "Vozes"][i] +
              '<input type=range aria-label="' +
              k +
              '" value="' +
              opt[k] +
              '" oninput="opt[this.ariaLabel]=+this.value;saveOpt();this.nextSibling.textContent=this.value"><b>' +
              opt[k] +
              "</b>",
          ),
        )
        .join("") +
        row(
          btn("Ritmo " + (opt.slow ? "lento" : "normal"), "toggle(0)") +
            btn(
              "Cozinha " + (opt.auto ? "automática" : "manual"),
              "toggle(1)",
            ) +
            btn("Analógico " + thumbModes[opt.thumb || 0], "toggleThumb()") +
            btn("Luz · " + lightModes[opt.light || 0], "changeLight()"),
        ) +
        row(
          btn("Voltar", "closePop()") +
            btn(
              document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia",
              "full()",
            ) +
            btn("Controles", "help()") +
            btn(
              opt.assist ? "Aparo fácil" : "Aparo normal",
              "opt.assist=!opt.assist;saveOpt();settings()",
            ) +
            (mode != "home" ? btn("Menu", "closePop();home()", "red") : ""),
        ) +
        "<small>v0.4.0 · Progresso salvo a cada decisão. Minigames reiniciam ao sair.</small>",
    ),
  );
}
function saveOpt() {
  localStorage.milOpt = JSON.stringify(opt);
}
function toggle(n) {
  let k = n ? "auto" : "slow";
  opt[k] = !opt[k];
  saveOpt();
  settings();
  focusAt(n + 3);
}
function resumeRun() {
  g = JSON.parse(localStorage[key]);
  sel = -1;
  locked = false;
  restoreWalk();
}
function newRun() {
  if (
    !localStorage[key] &&
    !localStorage[clearedKey] &&
    !localStorage[lessonKey]
  )
    return offerLesson();
  if (localStorage[key])
    pop(
      panel(
        "Nova expedição?",
        "A partida atual será substituída." +
          row(
            btn("Voltar", "closePop()") +
              btn("Começar", "closePop();begin()", "red"),
          ),
      ),
    );
  else begin();
}
function begin(order = null) {
  key = order ? "orderSave" : campaignKey;
  full(false);
  sound(1100, 0.7, 1050);
  g = {
    seed: Date.now() >>> 0,
    hp: 48,
    deck: [lesson ? 0 : 20, 1, 2, 3, 4, 0, 0, 1, 2, 2],
    bag: [],
    meals: [],
    log: [],
    gold: 0,
    guard: 0,
    crust: 0,
    x: 4,
    y: 8,
    d: 0,
    seen: {},
    done: {},
    kills: 0,
    exact: 0,
    cooked: 0,
    used: [],
    best: {},
    spice: 0,
  };
  campaignStart(order);
}
function rand() {
  g.seed = (1664525 * g.seed + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function go(m) {
  if (mode === "cooking") samples[4].pause();
  g.mode = m;
  sel = -1;
  locked = false;
  mini = null;
  store();
  render();
}
function render() {
  const from = mode;
  if (from === "story") {
    hush();
    reading = null;
  }
  const previous =
    mode === g.mode ? controls()[idx]?.getAttribute("onclick") : null;
  mode = g.mode;
  if (mode !== "battle") clearNicaFX();
  stage.style.backgroundImage = g.region
    ? "url(" + asset("arena" + (region().chapter - 1) + ".webp") + ")"
    : "";
  if (renderer) {
    renderer.domElement.hidden = mode != "walk" && mode !== "stash";
    renderer.last = 0;
  }
  warmDuel();
  music(
    mode == "battle" || mode == "meal"
      ? g.boss
        ? 4
        : 2
      : ["stove", "cooking", "machine", "dish"].includes(mode)
        ? 3
        : mode == "story"
          ? 0
          : mode == "won"
            ? 5
            : g.region && !lesson && floorSongs[region().chapter - 1]
              ? 5 + region().chapter
              : 1,
  );
  syncHearing();
  ui.innerHTML = {
    stash: stashUI, arrange: arrangeUI,
    bolinho: () =>
      panel(
        "Bolinho de arroz à milanesa",
        pic("rice2", "served", "height:40cqh") +
          row(btn("Servir ao Chef", "story('finale','end')", "gold")),
      ),
    device: panelDevice,
    orderIntro: () => orderScene(false),
    orderEnd: () => orderScene(true),
    story: storyUI,
    training: trainingUI,
    camp: campUI,
    exit: exitUI,
    fry: fryUI,
    battle: battle,
    meal: meal,
    loot: loot,
    walk: walk,
    stove: stove,
    dish: dish,
    machine: machine,
    shop: shop,
    won: receipt,
    lost: receipt,
  }[mode]();
  if(mode==="stash" && renderer){
    renderer.last=-Infinity;
    view(performance.now(),true);
    if(from==="walk") enterVault();
  }
  tuneLight();

  if (mode === "story") beginReading();
  if (mode === "battle" || mode === "meal") stageFight(from);
  finishGearRender();
  prepareScene(from);
  syncThumb();
  restoreFocus(previous);
}
const names = [
    "Alhozé",
    "Sir Cascudo",
    "Dona Tremelina",
    "Pato de Pressão",
    "Barão Bolor",
    "Chef Mil-Folhas",
    ...cast,
    ...pantry.map((p) => p[0]),
    ...guests.map((v) => v.name),
  ],
  parts = [
    "Alho",
    "Pinça",
    "Gelatina",
    "Pato",
    "Cogumelo",
    "Massa",
    "Alho nobre",
    "Pinça real",
    "Gelatina real",
    "Pato caipira",
    "Funghi dourado",
    "Massa fresca",
  ],
  ingredientArt = (i) => (i % 6 === 5 ? "pasta" : "f" + (i % 6)),
  food = (i) => pic(ingredientArt(i)),
  part = (i) => food(i) + (i > 5 ? "★ " : "") + parts[i];
const cards = [
  ["Corte", 1, "6 de dano", 6],
  ["Pancada", 2, "10 • excesso vira guarda", 10],
  ["Aparar", 1, "5 guarda e +1 carga"],
  ["Espetinho", 1, "3 × 2 de dano", 6, 3],
  ["Preparo", 0, "Compre 2 e descarte 1"],
  ["Filetar", 1, "Escolha 4 ou 5", 4],
  ["Avental", 1, "6 guarda • bloqueou tudo? +1 carta"],
  ["Rebote", 0, "Gaste a guarda em dano", 1],
  ["Duplinha", 1, "2 × 4 de dano", 8, 2],
  ["Pimenta", 0, "Próximo golpe +4"],
  ["Rolo", 2, "15 de dano", 15],
  ["Frigideira", 1, "4 dano e 4 guarda", 4],
  ["Garfada", 1, "3 dano • compre 1", 3],
  ["Canja", 1, "+3 PV e limpa • uso único"],
  ["Intervalo", 0, "Compre 1 • +1 energia"],
  ["Moedor", 2, "4 × 3 de dano", 12, 4],
  ["Toque final", 0, "1 de dano", 1],
  ["Salada", 1, "8 guarda • limpa efeitos"],
  ["Soco", 1, "7 de dano", 7],
  ["Tridente", 2, "3 × 4 e 3 guarda", 12, 3],
  ["Esporos", 1, "3 dano • veneno −3 por 3 turnos", 3],
  ["Limão", 1, "4 dano • ½ ataque por 2 turnos", 4],
  ["Panelada", 2, "6 dano • pula 1 ação do alvo", 6],
  ["Cebola", 1, "5 dano • silêncio por 2 turnos", 5],
  ["Polimento", 0, "Recupere 2 cargas"],
  ["Tampa", 1, "7 guarda e +1 carga"],
  ["Devolução", 1, "Dobre o próximo contra-ataque"],
  ["Reserva", 0, "1 aparo sem carga • uso único"],
  ["Improviso", 1, "5 guarda e +1 carga • temporária"],
];
const samples = [],
  quiet = matchMedia("(prefers-reduced-motion: reduce)");
function loadSounds() {
  for (let i = 0; i < 6; i++) {
    const el = new Audio(asset("effect" + i + ".mp3"));
    el.preload = "auto";
    samples.push(el);
  }
}
function cue(i, strength = 1, rate = 1) {
  if (!opt.sfx || !started || document.hidden) return;
  let a = samples[i];
  if (!a.paused) {
    if (i === 4) a.pause();
    else a = a.cloneNode();
  }
  a.currentTime = 0;
  a.volume = Math.min(1, (opt.sfx / 100) * strength);
  a.playbackRate = rate;
  a.preservesPitch = false;
  a.play().catch(() => {});
}
function card(i, a, c = "", dis = false) {
  const [name, cost, desc] = cards[i];
  const kind = [2, 6, 7, 17, 24, 25, 27, 28].includes(i)
    ? "guard"
    : cards[i][3]
      ? "attack"
      : "magic";
  return btn(
    '<span class="face"><span class="portrait">' +
      pic("c" + (i === 28 ? 2 : i), "") +
      "</span><b>" +
      cost +
      "</b><strong>" +
      name +
      "</strong><small>" +
      desc +
      "</small><i></i></span>",
    a,
    "card " + kind + " " + c,
    dis,
  );
}
function punchLine(i, e, d, j, im, x, y, block) {
  const heavy = [1, 7, 10, 11, 18].includes(i),
    count = cards[i][4] || 1;
  const text =
    block >= d ? "TIN!" : count > 1 ? "TÁ-TÁ!" : heavy ? "POW!" : "ZÁS!";
  const word = document.createElement("div");
  word.className = "comic " + (heavy ? "smash" : "");
  word.style.left = x + (j % 2 ? 1 : -1) * stage.clientHeight * 0.095 + "px";
  word.style.top = y - stage.clientHeight * 0.145 + "px";
  word.innerHTML =
    "<strong>" +
    text +
    "</strong><span>" +
    (block >= d ? "Bloqueou" : "−" + (d - block) + " PV") +
    "</span>" +
    (e.hp === 0 && !e.kid && !e.job ? "<em>Corte exato!</em>" : "");
  let delay = heavy ? 110 : 63,
    interval = 175,
    finish = delay + (count - 1) * interval;
  const hand = ui.querySelectorAll(".actor")[1];
  if (!quiet.matches && hand)
    hand.animate(
      heavy
        ? [
            { transform: "rotate(0)" },
            {
              transform: "translate(-3cqw,-16cqh) rotate(18deg)",
              offset: 0.23,
            },
            {
              transform: "translate(-21cqw,3cqh) rotate(-80deg)",
              offset: 0.36,
            },
            { transform: "none" },
          ]
        : [
            { transform: "none" },
            { transform: "translate(-17cqw,-5cqh) rotate(-63deg)" },
            { transform: "none" },
          ],
      heavy ? 365 : 220,
    );
  function strike(n) {
    if (!im.isConnected) return;
    flare(...point(im), block >= d ? "guard" : heavy ? "heavy" : "cut");
    if (!quiet.matches) {
      const [cx,cy]=point(im);
      if(heavy || g.tool!==2)paintHit(heavy?"blast":"slash",cx,cy,heavy?39:g.tool===12?59:48,n%2?100:-14,heavy?0:g.tool===12?0:123);
      burst(x, y, heavy ? 18 : 6);
    }
    if (n === 0) {
      poseTo(
        im,
        e.id < 6 ? asset("ouch"+e.id+".webp") : asset("hurt" + e.id + ".webp"),
        70,
      );
      cue(heavy ? 1 : 0, 1, i === 5 ? 1.2 : 1);
      if (block > 0 || e.id === 1 || e.id === 3)
        cue(3, 0.65, e.id === 1 ? 1.16 : 0.86);
      else cue(2, 0.58, [1.28, 1, 1.5, 0.9, 0.85, 0.7][lootType(e.id)]);
      fx.append(word);
      setTimeout(() => word.remove(), 1310);
      if (heavy && !quiet.matches)
        ui.animate(
          [
            { translate: "0 0" },
            { translate: "-.8cqh .6cqh" },
            { translate: ".6cqh -.4cqh" },
            { translate: "0 0" },
          ],
          155,
        );
    } else cue(0, 0.48, 1 + n * 0.16);
    const side = j % 2 ? 1 : -1;
    if (!quiet.matches)
      im.animate(
        [
          { filter: "brightness(2.3)", transform: "none" },
          {
            filter: "brightness(1.2)",
            transform:
              "translate(" +
              side * (heavy ? 4 : 2) +
              "cqh,-2cqh) rotate(" +
              side * (heavy ? 10 : 5) +
              "deg)",
            offset: 0.28,
          },
          { transform: "rotate(" + -side * 3 + "deg)", offset: 0.72 },
          { transform: "none" },
        ],
        { duration: 420 },
      );
    if (n === count - 1 && e.hp <= 0) {
      im.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.53 }, { opacity: 0 }],
        { duration: 600, fill: "forwards" },
      );
      if (!e.kid && !e.job)
        setTimeout(() => {
          let item = new Image();
          item.src = asset(ingredientArt(lootType(e.id)) + ".webp");
          item.style.cssText =
            "position:absolute;height:12cqh;left:" + x + "px;top:" + y + "px";
          fx.append(item);
          item.animate(
            [
              { scale: 0.3 },
              { scale: 1.2, translate: "0 -7cqh" },
              { scale: 0.1, translate: 40 - x + "px " + (20 - y) + "px" },
            ],
            580,
          ).onfinish = () => item.remove();
        }, 360);
    }
  }
  for (let n = 0; n < count; n++)
    setTimeout(() => strike(n), delay + n * interval);
  return finish + 620;
}

loadSounds();
function meet(list, first = false) {
  for (const id of list)
    if (id >= 6)
      for (const pose of ["hurt", "strike"])
        new Image().src = asset(pose + id + ".webp");
  cleanse();
  g.proc={};resetPan();
  g.first = first;
  g.guard = 0;
  g.costs = [];
  g.defenses = 0;
  g.boss = g.encounter === "boss";
  const chapter = region().chapter;
  g.en = list.map((id) => {
    const max = lesson && id === 4 ? 9 : encounterHP(id, chapter);
    return {
      id,
      max,
      hp: max,
      shell: { 18: 10, 19: 3, 20: 1 }[id] || 0,
      shield: id === 1 ? 5 : 0,
      hits: 0,
    };
  });
  g.crew = null;
  if (g.boss && brigades[list[0]]) {formBrigade(g.en[0]);new Image().src=asset("rage"+roster.indexOf(list[0])+".webp");}
  g.turn = 1;
  g.phase = 0;
  g.crust = g.guard = 0;
  g.drops = [];
  g.buff = "";
  g.dining = null;
  g.firstBite = 0;
  g.extra = g.reduce = g.power = 0;
  g.discard = false;
  g.apron = false;
  g.draw = first ? [...g.deck].reverse() : shuffle([...g.deck]);
  g.hand = [];
  g.bin = [];
  first || (!g.meals.length && g.encounter === "regular" && mode === "walk")
    ? eat(-1)
    : go("meal");
}
function draw(n) {
  while (n--) {
    if (!g.draw.length) g.draw = shuffle(g.bin.splice(0));
    if (g.draw.length) g.hand.push(g.draw.pop());
  }
}
function turn(n = 0) {
  handSlot = 0;
  aimSlot = g.crew ? g.en.findIndex((e) => e.leader) : 0;
  g.energy = 3 + (g.extra > 0 ? 1 : 0);
  if (g.extra > 0) g.extra--;
  const meal = g.dining;
  if (meal) {
    if (meal.i === 0) g.guard += meal.v;
    if (meal.i === 1) g.firstBite = meal.v;

    if (meal.i === 4 && g.turn <= meal.v) n++;
  }
  if (hasEffect(g, "shock")) g.energy--;
  draw(5 + n);
  if (g.turn===1) {
    firstGear();
    if (talent(0)) g.guard+=2;
    if (talent(5)) draw(1);
  }
  panTurn();
  releaseCards();
  emergencyGuard();
  g.notice =
    (meal && [4, 5, 10].includes(meal.i)
      ? meal.v >= g.turn
        ? (meal.i === 4
            ? "+1 carta"
            : meal.i === 10
              ? "Recarga dupla"
              : "+1 energia") +
          " • " +
          (meal.v - g.turn + 1) +
          (meal.v === g.turn ? " turno restante" : " turnos restantes")
        : ""
      : g.turn > 1 && meal && [2, 6, 7].includes(meal.i)
        ? ""
        : g.buff) || "Acerte o dano exato para ganhar uma parte especial.";
  go("battle");
}
function baseIntent(e) {
  if (e.job) return crewJob(e) === "attack" ? crewPower(e) : 0;
  if (e.id >= 24) return pattern(e).damage;
  if (e.id >= 18)
    return [
      8,
      7,
      10,
      e.hits ? 5 : 14,
      g.en.length > 1 && g.turn % 2 ? -8 : 8,
      8,
    ][e.id - 18];
  if (e.id >= 6) return pattern(e).damage;
  let i = e.id;
  if (i == 1 && g.turn % 2 == 0) return -6;
  if (i == 4 && g.en.length > 1) return -5;
  if (i == 5)
    return g.phase == 1
      ? 0
      : g.phase >= 2
        ? (g.phase - 2) % 3 == 0
          ? e.hits >= 3
            ? 8
            : 18
          : 7
        : g.turn % 2
          ? 9
          : -8;
  return [6, 8, 5, e.hits >= 2 ? 5 : 14, 6][i];
}
function baseTell(e) {
  if (e.job) return crewIntent(e);
  if (e.id === 22 && intent(e) < 0) return "◆ Aliado +8";
  if ((e.id >= 6 && e.id < 18) || e.id >= 24) return warning(e);
  let d = intent(e);
  return d < 0
    ? "◆ Guarda " + -d
    : !d
      ? "Discussão"
      : e.id == 3
        ? "⚔ " + d + " · " + Math.min(2, e.hits) + "/2"
        : d == 18
          ? "⚔ 18 · " + e.hits + "/3"
          : d == 9
            ? "⚔ 3 × 3"
            : e.id == 0
              ? "⚔ 2 × 3"
              : "⚔ " + d;
}
function hands() {
  const walk = mode === "walk";
  return (
    pic(
      walk ? "a6" : "pan0",
      "actor " + (walk ? "lantern" : "buckler"),
      "left:-2%;bottom:-4%",
    ) +
    (g.tool || g.skin ? heldTool() : pic("pan1", "actor skillet", "right:-2%;bottom:-6%;animation-delay:-1s")) +
    (walk ? "<div class=glow></div>" : "")
  );
}
function damage(i) {
  return Math.max(
    0,
    (i == 5 ? aim : i == 7 ? g.guard : cards[i]?.[3]) +
      g.power +
      (g.firstBite || 0) + toolBonus(i) -
      (g.crew?.weak || 0),
  );
}
function rivals(i, target) {
  return (
    hands() +
    hud() +
    (g.crew
      ? '<div class="roundBadge">Rodada ' +
        g.turn +
        (g.crew.weak ? " · Próximo golpe −" + g.crew.weak : "") +
        '</div><div class="foes row brigade">' +
        crewGaps()
      : '<div class="foes row">') +
    g.en
      .map((e, j) => {
        let plan = target ? strikePlan(e, i) : null,
          h = target ? e.hp - plan.loss : 0;
        return btn(
          "<span class=intent>" +
            (target && statusPreview(e, i, plan)
              ? statusPreview(e, i, plan)
              : tell(e)) +
            "</span>" +
            (defenseHint(e)
              ? "<span class=resist>" +
                (target && e.id === 19 && e.shell
                  ? "Camadas " + e.shell + " → " + plan.shell
                  : defenseHint(e)) +
                "</span>"
              : "") +
            ailmentArt(e) +
            affectedActor(e) +
            "<span class=name>" +
            eLabel(e) +
            (target
              ? " → " +
                (h <= 0 && e.job
                  ? "Volta na rodada " + (g.turn + 3)
                  : h == 0
                    ? "★ " + parts[lootType(e.id) + 6]
                    : h < 0
                      ? "Excesso " + -h
                      : h +
                        " PV" +
                        (plan.shield ? " ◆" + plan.shield : "") +
                        (e.id === 18 && plan.shell
                          ? " · Escudo " + plan.shell
                          : ""))
              : "") +
            bar(e.hp, e.max) +
            "</span>",
          "hit(" + j + ")",
          e.job ? "foe helper wing" + e.slot : e.leader ? "foe leader" : "foe",
          mode === "meal",
        );
      })
      .join("") +
    "</div>"
  );
}
function battle() {
  let i = g.hand[sel],
    target = cards[i]?.[3],
    total = Math.max(
      0,
      (hasEffect(g, "poison") ? 2 : 0) +
        Math.max(
          0,
          g.en.reduce((s, e) => s + Math.max(0, intent(e)), 0) -
            g.reduce -
            g.guard -
            g.crust,
        ),
    );
  return (
    rivals(i, target) +
    ailmentArt(g) +
    panMeter() +
    '<div class="tag msg">' +
    (g.discard
      ? "Escolha uma carta para descartar"
      : target
        ? "Escolha o alvo · " + damage(i) + " de dano antes da defesa"
        : (g.crew && g.notice.startsWith("Acerte o dano")
            ? "Derrube o chefe para eliminar a equipe"
            : g.notice) +
          " · Risco: −" +
          total +
          " PV") +
    '</div><div class="hand row">' +
    g.hand
      .map((c, j) => {
        let diff = j - (g.hand.length - 1) / 2;
        return card(
          c,
          "pick(" + j + ")",
          !g.discard && sealed(j)
            ? "sealed " + sealed(j)
            : j == sel
              ? "sel"
              : "",
          !g.discard && (sealed(j) || cards[c][1] > g.energy),
        ).replace(
          "<button",
          '<button style="--a:' +
            diff * 1.55 +
            "deg;--y:" +
            Math.abs(diff) * 0.24 +
            "cqh;--lag:" +
            (-j * 0.38 - ((performance.now() / 1000) % 3.6)) +
            "s;width:min(21cqh," +
            74 / g.hand.length +
            'cqw)"',
        );
      })
      .join("") +
    '</div><div class="corner left col">' +
    (i == 5 ? btn("Dano " + aim, "aim=9-aim;render()") : "") +
    '<span class="tag big">ϟ ' +
    g.energy +
    "</span><small class=tag>" +
    g.draw.length +
    " / " +
    g.bin.length +
    '</small></div><div class="corner right col">' +
    (target ? btn("Cancelar", "cancel()", "red") : "") +
    btn("Encerrar<br>turno", "endTurn()", "", g.discard) +
    "</div>"
  );
}
function eLabel(e) {
  return (
    names[e.id] + " " + e.hp + "/" + e.max + (e.shield ? " ◆" + e.shield : "")
  );
}
function pick(j) {
  if (locked) return;
  cue(5, 0.53);
  handSlot = j;
  let i = g.hand[j];
  if (g.discard) {
    const discarded = removeHeld(j);
    if (discarded !== 28) g.bin.push(discarded);
    g.discard = false;
    go("battle");
    return;
  }
  if (sealed(j) || cards[i][1] > g.energy) return;
  sel = sel == j ? -1 : j;
  if (sel >= 0 && !cards[i][3]) return hit(-1);
  render();
}
function drop(e) {
  if (e.kid || crewDefeat(e)) return;
  g.kills++;
  g.drops.push(lootType(e.id));
  if (!e.hp) {
    g.exact++;
    g.drops.push(lootType(e.id) + 6);
  }
}
function hit(j) {
  if (locked) return;
  if (sel < 0) {
    toast("Escolha uma carta");
    return;
  }
  if (sealed(sel)) return;
  let i = g.hand[sel],
    e = g.en[j];
  if (cards[i][3] && !e) return;
  if (!g.costs.includes(cards[i][1])) g.costs.push(cards[i][1]);
  panCard(i);
  const supportFX=gearCard(i,sel);
  if (guardCards.includes(i)) {
    g.defenses++;
    g.guard += g.guardBonus || 0;
  }
  if (cards[i][3]) for (const foe of g.en) if (foe.id === 13) foe.shield = 0;
  g.energy -= cards[i][1];
  removeHeld(sel);
  if (![4, 13, 14, 27, 28].includes(i)) g.bin.push(i);
  sel = -1;
  if (i == 4) {
    draw(2);
    g.discard = !!g.hand.length;
  }
  if (i == 2) g.guard += 5;
  if (i == 6) {
    g.guard += 6;
    g.apron = true;
  }
  if (i == 9) g.power += 4;
  if (i == 13) g.hp = Math.min(48, g.hp + 3);
  if (i == 14) {
    draw(1);
    g.energy++;
  }
  if (i === 13 || i === 17) cleanse();
  if (i == 17) g.guard += 8;
  if (!e) {
    g.notice = cards[i][0] + " • " + cards[i][2];
    if ([2, 6, 17].includes(i)) {
      cue(3, 0.42, 1.14);
      toast("Guarda +" + { 2: 5, 6: 6, 17: 8 }[i]);
    } else sound(380, 0.22, 760);
    go("battle");
    if (supportFX) animateSupport();
    if ([2, 6, 17].includes(i)) liftPan();
    return;
  }
  let plan = strikePlan(e, i),
    d = plan.raw,
    priorShield = d - plan.loss;
  if (g.crew) g.crew.weak = 0;
  const cracked = e.shell && !plan.shell;
  g.power = 0;
  g.firstBite = 0;
  if (i == 7) g.guard = 0;
  if (i == 11) g.guard += 4;
  if (i == 19) g.guard += 3;
  if (i == 12) draw(1);
  const applied = statusPreview(e, i, plan);
  if (
    ailmentKeys[i - 20] &&
    plan.loss > 0 &&
    e.hp > plan.loss &&
    !(i === 22 && e.steadyUntil >= g.turn)
  )
    afflict(e, ailmentKeys[i - 20]);
  e.hp -= plan.loss;
  toolStrike(e,i,plan.loss);
  e.shield = plan.shield;
  e.shell = plan.shell;
  if (d > 0) e.hits += cards[i][4] || 1;
  if (e.hp <= 0) {
    if (i == 1) g.guard += Math.min(6, -e.hp);
    drop(e);
    if (e.leader) g.en = [];
    else g.en.splice(j, 1);
    if (g.crew)
      aimSlot = Math.max(
        0,
        g.en.findIndex((x) => x.leader),
      );
  } else if (e.id == 2 && !e.kid && !e.split && e.hp < 8) {
    e.split = true;
    g.en.push({ ...e, effects: {}, steadyUntil: 0, kid: true, hp: 4, max: 4 });
  }
  if (e.id == 5 && e.hp <= 32 && !g.phase) g.phase = 1;
  g.notice =
    e.hp <= 0
      ? e.job
        ? names[e.id] + " volta na rodada " + (g.turn + 3)
        : "Na mochila • " + parts[lootType(e.id) + (e.hp == 0 ? 6 : 0)]
      : (cracked ? "Defesa quebrada! • " : "") +
        "Dano " +
        plan.loss +
        " • " +
        names[e.id] +
        (applied ? " • " + applied : "");
  locked = true;

  let im = document.querySelectorAll(".mon")[j],
    r = im.getBoundingClientRect();
  let box = stage.getBoundingClientRect(),
    xx = r.x + r.width / 2 - box.x,
    yy = r.y + r.height / 2 - box.y;
  if(supportFX)animateSupport();
  const impactTime = punchLine(i, e, d, j, im, xx, yy, priorShield);
  const combatState = g;
  setTimeout(() => {
    if (combatState !== g) return;
    if (!g.en.length) win();
    else go("battle");
  }, impactTime);
}
function win() {
  cleanse();
  g.crew = null;
  g.bag.push(...g.drops);
  g.gold += 5 + (hasCharm(3)?3:0) + (talent(4)?2:0);
  if (talent(1)) g.hp=Math.min(48,g.hp+2);
  if (g.boss) return afterFight();
  g.offers = shuffle(cards.map((_, i) => i).slice(5, 28)).slice(0, 3);
  sound(540, 0.5, 1050);
  go("loot");
}
function loot() {
  return panel(
    "Pedido atendido!",
    row(g.drops.map(part).join(" ") + " · +" + ((hasCharm(3) ? 8 : 5)+(talent(4)?2:0)) + " moedas") +
      "<h2>Escolha uma carta</h2>" +
      row(g.offers.map((i) => card(i, "reward(" + i + ")")).join("")) +
      btn("Pular", "reward(-1)", "dark"),
  );
}
function reward(i) {
  if (i >= 0) g.deck.push(i);
  afterFight();
}
const beat = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const moves = [
  ["Bafo de alho", "PUF!", "#daef62"],
  ["Escudada", "PÁ!", "#ffa32d"],
  ["Barrigada de gelatina", "PLOFT!", "#ff60ab"],
  ["Jato de pressão", "FSSSH!", "#ffdf92"],
  ["Nuvem de esporos", "POF!", "#b4ee5a"],
  ["Garfo e faca", "TCHÁ!", "#ff834b"],
];

function transient(cls, html, time) {
  const node = document.createElement("div");
  node.className = cls;
  node.innerHTML = html;
  fx.append(node);
  setTimeout(() => node.remove(), time);
  return node;
}
function point(el) {
  const box = stage.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  return [
    ((r.x + r.width / 2 - box.x) / box.width) * 100,
    ((r.y + r.height / 2 - box.y) / box.height) * 100,
  ];
}
function incoming(e, im, n, to) {
  if (quiet.matches) return;
  const [x, y] = point(im),
    [tx, ty] = to;
  const puff = [0, 3, 4].includes(e.id);
  const node = transient(
    "incoming " + (puff ? "cloud" : "swipe"),
    "<i></i>",
    260,
  );
  node.style.color = moves[e.id][2];
  node.animate(
    [
      { left: x + "%", top: y + "%", scale: 0.14, rotate: "0deg" },
      {
        left: tx + "%",
        top: ty + "%",
        scale: 1,
        rotate: (n % 2 ? 45 : -40) + "deg",
      },
    ],
    { duration: 255, easing: "ease-in", fill: "both" },
  );
}
function labelAt(x, y, text, line, blue, time = 1130) {
  const word = transient(
    "comic reply" + (blue ? " blue" : ""),
    "<strong>" + text + "</strong><span>" + line + "</span>",
    time,
  );
  word.style.cssText =
    "left:" + x + "%;top:" + y + "%;animation-duration:" + time + "ms";
  return word;
}
function absorb(d, e) {
  for (const key of ["reduce", "guard", "crust"]) {
    const used = Math.min(d, g[key]);
    g[key] -= used;
    d -= used;
    if (key === "crust" && used && !g.crust) {
      e.hp -= 3;
      if (e.hp <= 0) {
        drop(e);
        g.crumb = g.boss && !e.job;
      }
    }
  }
  g.hp = Math.max(0, g.hp - d);
  return d;
}
function reaction(id, d, amount, n, count) {
  flare(21, 69, d > 0 ? "hurt" : "guard");
  const hurt = d > 0,
    soft = quiet.matches;
  const head = ui.querySelector(".top"),
    face = head.querySelector("img");
  face.src = asset(hurt ? "b8.webp" : "a8.webp");
  const health = head.children[1],
    guard = head.children[2];
  health.innerHTML = "♥ " + g.hp + "/48" + bar(g.hp, 48);
  guard.textContent =
    "Guarda " + g.guard + (g.crust ? " • Crosta " + g.crust : "");
  const tint = transient("rim" + (hurt ? "" : " blue"), "", 470);
  if (soft) tint.style.opacity = ".27";
  if (!soft) {
    const force = hurt ? Math.min(1.6, 0.42 + d / 10) : 0.38;
    ui.animate(
      [
        { translate: "0 0" },
        { translate: force + "cqh " + force + "cqh" },
        { translate: -force + "cqh 0" },
        { translate: "0 0" },
      ],
      178,
    );
    ui.querySelectorAll(".actor").forEach((el, i) =>
      el.animate(
        [
          { transform: "none" },
          {
            transform:
              "translateY(" +
              (hurt ? 10 : -13) +
              "cqh) rotate(" +
              (i ? 1 : -1) * (hurt ? 17 : -25) +
              "deg)",
          },
          { transform: "none" },
        ],
        280,
      ),
    );
    (hurt ? health : guard).animate(
      [
        { scale: 1 },
        { scale: 1.22, background: hurt ? "#e73120" : "#117db7" },
        { scale: 1 },
      ],
      260,
    );
    burst(stage.clientWidth * 0.21, stage.clientHeight * 0.54, 10);
  }
  if (hurt) {
    cue(
      [2, 1, 2, 0, 2, 1][id],
      0.87,
      [1.27, 0.89, 0.67, 0.74, 0.85, 1.2][id] + n * 0.06,
    );
    sound(id === 2 ? 360 : 149 + d * 5, 0.23, id === 2 ? 63 : 39, "triangle");
  } else {
    cue(3, 0.85, 1.14 + n * 0.08);
    sound(870, 0.15, 490);
  }
  const time = n === count - 1 || !g.hp ? 1130 : 475;
  const badge = transient(
    "recoil" + (hurt ? "" : " blue"),
    hurt ? pic("b8", "") : "<b>◆</b>",
    time,
  );
  badge.style.animationDuration = time + "ms";
  const line =
    (count > 1 ? n + 1 + "/" + count + " · " : "") +
    (hurt ? "−" + d + " PV" : "Bloqueou " + amount) +
    (hurt && d < amount ? " · ◆ " + (amount - d) : "");
  labelAt(22, 49, hurt ? moves[id][1] : "TIN!", line, !hurt, time);
}
async function enemyAction(e, j, d, foes) {
  const foe = foes[j],
    im = foe.querySelector(".mon"),
    def = d < 0;
  if (e.job && crewJob(e) !== "attack") return serveBoss(e, foe, im, foes);
  const target =
    def && (e.id === 4 || e.id === 22) && g.en[(j + 1) % foes.length].hp > 0
      ? (j + 1) % foes.length
      : j;
  const title =
    e.id >= 24
      ? def
        ? "Levantar guarda"
        : guests[e.id - 24].move
      : e.id >= 18 && !def
        ? pantry[e.id - 18][3]
        : e.id >= 6 && e.id < 18
          ? specialMoves[e.id - 6]
          : def
            ? target === j
              ? "Levantar guarda"
              : "Proteger " + names[g.en[target].id]
            : !d
              ? "Discussão na cozinha"
              : d === 18
                ? "Prato principal"
                : moves[e.id][0];
  const msg = ui.querySelector(".msg");
  msg.textContent = names[e.id] + " • " + (furious(e)&&pattern(e).name||title);
  foe.classList.add("acting");
  prepareStrike(im, e, def);
  const count = e.id === 0 || d === 9 ? 3 : 1;
  if (!quiet.matches)
    im.animate(
      [
        { transform: "none" },
        {
          transform: "translateY(-2cqh) rotate(-7deg) scale(.88)",
          offset: 0.45,
        },
        { transform: "translateY(3cqh) rotate(5deg) scale(1.18)" },
      ],
      { duration: 440, fill: "forwards" },
    );
  cue(5, 0.45, 0.74);
  await beat(200);
  if (d <= 0) {
    await beat(240);
    const ally = g.en[target],
      el = foes[target];
    if (!d) e.rested = true;
    ally.shield -= d;
    el.querySelector(".name").innerHTML = eLabel(ally) + bar(ally.hp, ally.max);
    const [x, y] = point(el.querySelector(".mon"));
    labelAt(
      x,
      y,
      def ? "CLANG!" : "CHEGA!",
      def ? "◆ +" + -d + " Guarda" : "Segunda fase",
      def,
    );
    if (def) el.classList.add("protected");
    cue(def ? 3 : 2, 1, 0.78);
  } else {
    await volley(e, j, d, foe, im, msg);
  }
  await beat(760);
  settle(im, e);
  foe.classList.remove("acting");
  foe.querySelector(".intent").textContent = "✓";
  if (e.hp <= 0) foe.style.opacity = "0";
  await beat(380);
}
async function endTurn(force = false) {
  if (locked || g.discard || mode != "battle") return;
  if (
    !force &&
    g.hand.some((i, j) => !sealed(j) && cards[i][1] <= g.energy && i != 4) &&
    g.energy > 0
  )
    return pop(
      panel(
        "Encerrar o turno?",
        "Você ainda tem energia para jogar." +
          row(
            btn("Voltar", "closePop()") +
              btn("Encerrar", "closePop();endTurn(true)", "red"),
          ),
      ),
    );
  locked = true;
  sel = -1;
  const initialHp = g.hp,
    intents = g.en.map(intent);
  const foes = [...ui.querySelectorAll(".foe")];
  ui.classList.add("responding");
  ui.inert = true;
  try {
    if (hasEffect(g, "poison")) await poisonTick(g);
    expire(g);
    syncHearing();
    g.stunnedCard = null;
    g.sealed = [];
    g.en.forEach((e, j) => {
      e.shield = 0;
      foes[j].querySelector(".name").innerHTML = eLabel(e) + bar(e.hp, e.max);
    });
    if (g.crew) g.crew.weak = 0;
    const order = g.en.map((_, i) => i);
    if (g.crew)
      order.sort((a, b) => Number(!!g.en[b].leader) - Number(!!g.en[a].leader));
    for (const j of order) {
      if (!g.hp || (g.crew && !g.en.some((x) => x.leader && x.hp > 0))) break;
      const foe = g.en[j];
      if (foe.hp > 0) {
        await statusTurn(foe, j, intents[j], foes);
        if (g.hp && foe.hp > 0 && hasEffect(foe, "poison"))
          await poisonTick(foe, foes[j]);
        expire(foe);
      }
    }
  } finally {
    ui.inert = false;
    ui.classList.remove("responding");
  }
  const loss = initialHp - g.hp;
  g.en = g.en.filter((e) => e.hp > 0);
  g.guard = 0;
  g.bin.push(...g.hand.splice(0).filter((i) => i !== 28));
  g.turn++;
  if (g.hp) crewReturn();
  g.costs = [];
  g.defenses = 0;
  for (let e of g.en) e.hits = 0;
  if (g.phase) g.phase++;
  let bonus = g.apron && !loss ? 1 : 0;
  g.apron = false;
  if (!g.hp) finish(false);
  else if (!g.en.length) win();
  else turn(bonus);
}

function explore() {
  if (g.atRest) return go("camp");
  if (g.cleared && mode === "shop" && g.region === "despensa")
    return go("exit");
  g.guard = g.crust = 0;
  markSeen();
  go("walk");
}
function build() {
  try {
    const T = THREE;
    const props = new Map(),
      manager = new T.LoadingManager(),
      loader = new T.TextureLoader(manager),
      propLoader = new T.TextureLoader();
    function loadProp(name) {
      if (!props.has(name))
        props.set(
          name,
          propLoader.load(asset(name + ".webp"), (t) => {
            t.colorSpace = T.SRGBColorSpace;
          }),
        );
      return props.get(name);
    }
    renderer = new T.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(
      Math.min(1.25, devicePixelRatio, 960 / stage.clientWidth),
    );
    const canvas=renderer.domElement;
    canvas.style.opacity="0";
    canvas.style.transition="opacity .26s";
    manager.onLoad=()=>{
      if(renderer?.domElement!==canvas)return;
      renderer.last=-Infinity;
      if(["walk","stash"].includes(mode))view(performance.now(),mode==="stash");
      canvas.dataset.ready="yes";
      canvas.style.opacity="1";
    };
    stage.prepend(canvas);
    scene = new T.Scene();
    scene.background = new T.Color(0x362040);
    scene.fog = new T.FogExp2(region().tint, 0.052);
    cam = new T.PerspectiveCamera(69, 1, 0.04, 50);
    scene.add(cam);
    const { mats, wood, face, frame } = dressHall(T, loader, brick);
    let box = new T.BoxGeometry(),
      lampMat = new T.MeshBasicMaterial({ color: 0xffcf67 });
    const chunks = new Map();
    function brick(m, x, y, z, w, h, d) {
      const bucket = Math.floor(x / 20) + "," + Math.floor(z / 20) + "," + m.id;
      let o = new T.Object3D();
      if (!chunks.has(bucket)) chunks.set(bucket, { material: m, objects: [] });
      chunks.get(bucket).objects.push(o);
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      return o;
    }
    lamp = new T.PointLight(0xffb059, 17, 9);
    cam.add(lamp);
    lamp.position.set(-0.72, -0.28, -0.48);

    for (let y = 0; y < width(); y++)
      for (let x = 0; x < width(); x++)
        if (tile(x, y) != "#") {
          let X = x * 4,
            Z = y * 4;
          brick(mats[4], X, -0.11, Z, 4, 0.22, 4);
          brick(mats[5], X, 3.93, Z, 4, 0.2, 4);
          for (let [dx, dz] of dirs) {
            if (tile(x + dx, y + dz) != "#") continue;
            let a = X + dx * 2,
              b = Z + dz * 2;
            const wall = face(x, y, dx, dz);
            if (pantryFX && wall === mats[2]) pantryFX.torch(a, b, dx, dz);
            brick(wall, a, 1.9, b, dx ? 0.12 : 4, 3.8, dz ? 0.12 : 4);
            for (let h of [0.08, 3.73])
              brick(wood, a, h, b, dx ? 0.33 : 4, 0.17, dz ? 0.33 : 4);
          }
          frame(X, Z);
          let c = tile(x, y);
          if (c === "G") {
            let horizontal = tile(x, y - 1) !== "#" || tile(x, y + 1) !== "#";
            for (let i = -3; i <= 3; i++)
              brick(
                wood,
                X + (horizontal ? i * 0.47 : 0),
                1.85,
                Z + (horizontal ? 0 : i * 0.47),
                0.19,
                3.8,
                0.19,
              );
            brick(
              lampMat,
              X,
              3.3,
              Z,
              horizontal ? 3.5 : 0.18,
              0.11,
              horizontal ? 0.18 : 3.5,
            );
          }
          if (labels[c]) {
            const mat = new T.SpriteMaterial({
              map: loadProp(prop(c)),
              transparent: true,
              alphaTest: 0.04,
            });
            let o = new T.Sprite(mat);
            const size =
              c === "T" ? 2.65 : c === "K" ? 1.65 : c === "G" ? 1.45 : 1.9;
            o.scale.set(size, c === "T" ? size * 0.55 : size, 1);
            o.position.set(
              X,
              c === "T" ? 0.65 : c === "G" ? 1.65 : c === "K" ? 1.18 : 0.94,
              Z,
            );
            o.userData = {
              key: y * width() + x,
              kind: c,
              originX: X,
              originZ: Z,
            };
            if (c === "G") {
              o.userData.open = g.keys >= region().need;
              o.userData.guard = loadProp("rival" + region().elite);
            }
            if (c !== "T") pantryFX?.shadow(o);
            scene.add(o);
          }
        }
    for (const { material, objects } of chunks.values()) {
      let group = new T.InstancedMesh(box, material, objects.length);
      objects.forEach((o, i) => {
        o.updateMatrix();
        group.setMatrixAt(i, o.matrix);
      });
      scene.add(group);
    }
  } catch (e) {
    console.warn("Visualização em mapa", e);
    renderer?.domElement.remove();
    renderer = null;
  }
}
function view(t, handingOff = false) {
  if (!renderer) return;
  let w = stage.clientWidth,
    h = stage.clientHeight;
  if (
    renderer.domElement.clientWidth != w ||
    renderer.domElement.clientHeight != h
  ) {
    renderer.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  let p = moving ? Math.min(1, (t - moving.start) / 300) : 1,
    q = p * p * (3 - 2 * p) * (moving?.ambush ? 1 - approachDistance / 4 : 1);
  cam.position.set(
    4 * (g.x - (moving?.dx || 0) * (1 - q)),
    1.54 + 0.05 * Math.sin(Math.PI * p),
    4 * (g.y - (moving?.dy || 0) * (1 - q)),
  );
  cam.rotation.y = (-(g.d - (moving?.rot || 0) * (1 - q)) * Math.PI) / 2;
  if((mode==="stash"&&g.treasure?.approach)||moving?.cache){
    const back=mode==="stash"?3.1:4-.9*q;
    const dir=dirs[g.d];
    cam.position.set(4*g.x-dir[0]*back,1.54,4*g.y-dir[1]*back);
  }
  lamp.intensity = 18 + Math.sin(t / 181) * 1.5 + Math.sin(t / 61) * 0.45;
  if (!moving && t - (renderer.last || 0) < (pantryFX ? 33 : 110)) return;
  renderer.last = t;
  for (const o of scene.children)
    if (o.isSprite) {
      if (o.userData.kind === "G") {
        const { originX, originZ } = o.userData;
        const dx = cam.position.x - originX,
          dz = cam.position.z - originZ,
          d = Math.max(1, Math.hypot(dx, dz));
        o.position.x = originX + (0.42 * dx) / d;
        o.position.z = originZ + (0.42 * dz) / d;
      }
      if (
        o.userData.kind === "G" &&
        !o.userData.open &&
        g.keys >= region().need
      ) {
        o.material.map.dispose();
        o.material.map = o.userData.guard;
        o.userData.open = true;
      }
      if ("BJOU".includes(o.userData.kind) && !quiet.matches) {
        o.material.color.setRGB(1.17+.18*Math.sin(t/245),1.08,.96);
        o.position.y=.88+.035*Math.sin(t/275);
      }
      if (o.userData.kind === "K" && !quiet.matches)
        o.position.y = 1.18 + 0.065 * Math.sin(t / 330);
      o.visible =
        !!o.material.map.image &&
        !(g.cleared && o.userData.kind === "G") &&
        !((handingOff || mode==="stash") && o.userData.key === pos()) &&
        !g.done[o.userData.key] &&
        o.position.distanceTo(cam.position) > 2.1;
    }
  pantryFX?.tick(t);
  renderer.render(scene, cam);
}

function step(rot, reverse = false) {
  if (moving || mode != "walk" || modal) return;
  let [dx, dy] = rot ? [0, 0] : dirs[(g.d + (reverse ? 2 : 0)) % 4];
  let ahead = tile(g.x + dx, g.y + dy);
  if (!rot && ahead === "G") return atGate();
  if (ahead == "#") {
    if(!rot&&!reverse&&isSeam(pos()+dx+dy*width()))breakSeam();
    return;
  }
  const ambush =
    !rot &&
    ["A", "D", "C"].includes(ahead) &&
    !g.done[pos() + dx + dy * width()];
  const cache=!rot&&!reverse&&"BJOU".includes(ahead)&&!g.done[pos()+dx+dy*width()];
  moving = { dx, dy, rot, ambush, cache, start: performance.now() };
  if(cache){
    if(!quiet.matches)for(const el of ui.children)el.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});
    for(let i=0;i<4;i++)new Image().src=asset("coffer"+((ahead==="O"?8:ahead==="B"?0:4)+i)+".webp");
  }
  if (ambush && !quiet.matches) {
    for (const id of squad(ahead,pos()+dx+dy*width()))
      new Image().src = asset(sprite(id) + ".webp");
    ui.querySelectorAll(".navigator,.corner").forEach((el) =>
      el.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 275,
        fill: "forwards",
      }),
    );
  }
  sound(115, 0.16, 50);
  g.x += dx;
  g.y += dy;
  g.d = (g.d + rot + 4) % 4;
  const walkingState = g;
  setTimeout(() => {
    if (walkingState !== g || mode != "walk") return;
    if (moving?.ambush) view(moving.start + 300, true);
    const approach=!!moving?.cache;
    moving = null;
    if (rot) explore();
    else landed(approach);
  }, 315);
}
function coin(n) {
  return '<span class="coin"><i aria-hidden="true">✦</i>' + n + "</span>";
}
function wares(id, caption, action, price, disabled = false) {
  return btn(
    '<span class="displayDish">' +
      food(id) +
      "</span><strong>" +
      caption +
      "</strong>" +
      coin(price),
    action,
    "ware",
    disabled,
  );
}
function shop() {
  return (
    '<main class="fill bazaar" style="background-image:url(' +
    asset("fair.webp") +
    ')">' +
    embers() +
    stall() +
    '<header><h1>Feira da Madrugada</h1><div class="wallet">' +
    coin(g.gold) +
    "<span>♥ " +
    g.hp +
    "/48</span></div></header>" +
    '<section class="wares">' +
    parts
      .slice(0, 5)
      .map((n, i) => wares(i, n, "buy(" + i + ")", 3, g.gold < 3))
      .join("") +
    "</section>" +
    '<footer class="row">' +
    btn("Curar 8 PV " + coin(5), "buy(5)", "heal", g.gold < 5 || g.hp >= 48) +
    btn("Vender parte " + coin("+2"), "sell()", "dark", !g.bag.length) +
    btn("Sair da feira", "explore()", "gold") +
    "</footer></main>"
  );
}
function buy(i) {
  const price = i === 5 ? 5 : 3;
  if (g.gold < price || (i === 5 && g.hp >= 48)) return;
  const gain = Math.min(8, 48 - g.hp);
  if (i === 5) g.hp += gain;
  else g.bag.push(i);
  g.gold -= price;
  go("shop");
  receiptNote(i === 5 ? "+" + gain + " PV" : parts[i] + " na mochila");
}
const pitches = [
  "Alho fresquinho. Ainda reclama!",
  "Cuidado, essa pinça guarda rancor.",
  "Treme mais que eu no fim do mês.",
  "O pato já veio sob pressão.",
  "Esse aqui eu juro que é comestível.",
  "Oito de vida. Sem gosto de remédio!",
  "Deixa eu ver o que você trouxe.",
  "Volte sempre! De preferência com troco.",
];
let merchant;
function gaze() {
  return '<svg class="gaze" aria-hidden="true" viewBox="0 0 512 512"><defs><clipPath id="eyelids"><path d="M233 156 Q269 130 295 149 Q301 155 297 164 L255 167 Q238 168 233 156 M352 142 Q363 125 378 133 L382 146 Q360 155 352 142"/></clipPath></defs><g clip-path="url(#eyelids)"><path fill="#fbeac2" d="M230 123H385V170H230Z"/><g class="tracking"><ellipse cx="286" cy="162" rx="13" ry="15" fill="#190f0e"/><circle cx="282" cy="155" r="2.8" fill="#fff6ce"/></g><g class="trackingFar"><ellipse cx="377" cy="145" rx="8.5" ry="12" fill="#190f0e"/><circle cx="374" cy="141" r="2" fill="#fff6ce"/></g></g></svg>';
}
function stall() {
  merchant = { next: performance.now() + 1700, until: 0, index: -1, pose: 0 };
  return (
    '<div class="vendor" aria-hidden="true">' +
    Array.from({ length: 6 }, (_, i) =>
      pic("seller" + i, "pose" + (i ? "" : " visible")),
    ).join("") +
    gaze() +
    '</div><div class="speech" role="status">Freguesia! Chega mais!</div>'
  );
}
function pose(i) {
  if (i === merchant.pose) return;
  const actor = $(".vendor");
  if (!actor) return;
  actor.children[merchant.pose].classList.remove("visible");
  actor.children[i].classList.add("visible");
  actor.classList.toggle("looking", i === 2);
  merchant.pose = i;
}
function attend(el) {
  if (mode !== "shop" || modal || !el) return;
  const k = [...ui.querySelectorAll(".bazaar button")].indexOf(el);
  if (k < 0 || merchant.index === k) return;
  merchant.index = k;
  const t = performance.now();
  if (t < merchant.until) return;
  inspectGoods(t);
}
function inspectGoods(t) {
  const k = merchant.index;
  if (k < 0) return;
  $(".speech").textContent = pitches[k];
  if (quiet.matches) return;
  const actor = $(".vendor");
  const look = Math.min(4, k);
  actor.style.setProperty("--lean", (look - 2) * 0.42 + "deg");
  actor.style.setProperty("--eye", -36 + look * 9 + "px");
  actor.style.setProperty("--far", -15 + look * 3.75 + "px");
  pose(k === 6 ? 5 : k === 7 ? 3 : 2);
  merchant.next = t + 1050;
}
function marketTick(t) {
  if (!merchant || document.hidden || modal) return;
  if (merchant.until) {
    if (t < merchant.until) return;
    merchant.until = 0;
    pose(0);
    if (merchant.index >= 0) inspectGoods(t);
    else $(".speech").textContent = "Mais alguma coisa?";
  }
  if (quiet.matches || t < merchant.next) return;
  if (merchant.pose !== 0) {
    pose(0);
    merchant.next = t + 1800 + Math.random() * 1750;
  } else {
    const blink = Math.random() < 0.74;
    pose(blink ? 1 : 3);
    merchant.next = t + (blink ? 145 : 930);
  }
}
ui.addEventListener("pointerover", (ev) =>
  attend(ev.target.closest(".bazaar button")),
);
function receiptNote(text, selling = false) {
  cue(3, 0.25, 1.55);
  merchant.until = performance.now() + 1900;
  $(".speech").textContent =
    text + (selling ? " • Negócio fechado!" : " • Tá na mão!");
  pose(selling ? 5 : 4);
  if (quiet.matches) return;
  const actor = $(".vendor");
  actor.animate(
    [
      { translate: "0 0" },
      { translate: "0 1cqh", offset: 0.16 },
      { translate: "0 -2cqh", offset: 0.44 },
      { translate: "0 0" },
    ],
    420,
  );
  const token = document.createElement("div");
  token.className = "flyingCoin";
  token.innerHTML = coin("");
  ui.querySelector(".bazaar").append(token);
  token.animate(
    [
      { left: "66%", top: "19%", scale: 1 },
      { left: "47%", top: "4%", scale: 1.6, rotate: "150deg" },
      { left: "32%", top: "40%", scale: 0.8, rotate: "360deg" },
    ],
    {
      duration: 680,
      direction: selling ? "reverse" : "normal",
      easing: "ease-in-out",
    },
  ).onfinish = () => token.remove();
}
function trade(j) {
  g.bag.splice(j, 1);
  g.gold += 2;
  closePop();
  go("shop");
  receiptNote("+2 moedas", true);
}
function sell() {
  pop(
    panel(
      "Vender por 2 moedas",
      '<div class="row wrap scroll stock">' +
        g.bag
          .map((id, j) =>
            wares(
              id,
              (id >= 6 ? "★ " : "") + parts[id],
              "trade(" + j + ")",
              "+2",
            ),
          )
          .join("") +
        "</div>" +
        btn("Voltar", "closePop()"),
    ),
  );
}

const recipes = [
  ["Casquinha ao alho", "01", 20, [4, 6, 8], "de guarda por turno"],
  ["Pato ao alho", "03", 21, [3, 5, 7], "de dano no 1º ataque de cada turno"],
  ["Gelatina de cogumelo", "24", 22, [10, 16, 22], "PV de cura imediata"],
  [
    "Espeto de pinça e funghi",
    "14",
    23,
    [4, 6, 9],
    "de dano por contra-ataque",
  ],
  [
    "Terrine de pato",
    "23",
    24,
    [3, 5, 7],
    "turnos com +1 carta e +1 energia inicial",
  ],
  ["Risoto de alho e funghi", "04", 25, [3, 5, 7], "turnos com +1 energia"],
  ["Caldo improvisado", "", 14, [8, 12, 16], "de guarda inicial"],
  [
    "Masmorra à Milanesa",
    "",
    5,
    [12, 18, 24],
    "de crosta • causa 3 ao quebrar",
  ],
];
// 6 remains readable for old saves. New combinations each keep their own art.
const specials = [
  ["00", "Creme de alho", 0],
  ["02", "Alho em gelatina", 2],
  ["05", "Ravióli ao alho", 1],
  ["11", "Bisque de pinças", 0],
  ["12", "Pinça em aspic", 3],
  ["13", "Pato à beira-mar", 1],
  ["15", "Talharim de pinça", 3],
  ["22", "Gelatina em dobro", 2],
  ["25", "Folhado de gelatina", 4],
  ["33", "Pato em dobro", 1],
  ["34", "Pato com funghi", 5],
  ["35", "Talharim de pato", 4],
  ["44", "Dueto de cogumelos", 5],
  ["45", "Ravióli de funghi", 0],
  ["55", "Ninhos de massa", 6],
];
specials.forEach(([key, name, kind], j) =>
  recipes.push([name, key, 26 + j, recipes[kind][3], recipes[kind][4]]),
);
// Keep existing recipes, art and inventory IDs stable.
recipes[11] = ["Bisque de pinças", "11", 29, [1, 1, 1], "carga máxima na luta"];
recipes[14] = [
  "Talharim de pinça",
  "15",
  32,
  [10, 18, 25],
  "ms para o aparo perfeito",
];
recipes[20] = [
  "Dueto de cogumelos",
  "44",
  38,
  [3, 4, 5],
  "turnos de recuperação dupla",
];
const mealKind = (id) =>
  ({ 11: 8, 14: 9, 20: 10 })[id] ?? specials[id - 8]?.[2] ?? id;
function desc([i, q]) {
  let [n, , f, a, d] = recipes[i];
  return (
    pic("f" + f) +
    " " +
    n +
    " · +" +
    a[q] +
    " " +
    d +
    (i === 2 && g.hp === 48 ? " (vida cheia)" : "")
  );
}
function meal() {
  const hint = g.boss
    ? g.crew
      ? "Derrube o chefe e os ajudantes caem juntos. Sozinhos, voltam após 2 rodadas."
      : "Azul bloqueia. Dourado permite devolver. Cada aparo gasta carga."
    : g.en.some((e) => e.id === 3)
      ? "Acerte o pato duas vezes para aliviar a pressão."
      : g.meals.length
        ? "Escolha um prato para esta luta"
        : "Combine dois ingredientes no fogão para levar um prato.";
  return (
    rivals() +
    '<div class="tray"><div class="tag">' +
    hint +
    "</div>" +
    row(
      g.meals
        .map(([id, q], j) => {
          const [name, , f, values, effect] = recipes[id],
            full = mealKind(id) === 2 && g.hp >= 48;
          return btn(
            pic("f" + f) +
              "<span>" +
              name +
              "<small>" +
              (full ? "Vida cheia" : "+" + values[q] + " " + effect) +
              "</small></span>",
            "eat(" + j + ")",
            "cream serving",
            full,
          );
        })
        .join("") +
        btn(g.meals.length ? "Lutar sem comer" : "Lutar", "eat(-1)", "gold"),
    ) +
    "</div>"
  );
}
function eat(j) {
  if (j >= 0) {
    let [i, q] = g.meals.splice(j, 1)[0],
      [n, , , a, d] = recipes[i],
      v = a[q];
    g.buff = n + " +" + v + " " + d;
    g.used.push(g.buff);
    i = mealKind(i);
    g.dining = { i, v };
    if (i === 6) g.guard = v;
    if (i == 2) g.hp = Math.min(48, g.hp + v);
    if (i === 4) g.extra = 1;
    if (i == 5) g.extra = v;
    if (i == 7) g.crust = v;
  }
  turn();
}
function recipe() {
  let k = g.picks
      .map((j) => g.bag[j] % 6)
      .sort()
      .join(""),
    r = recipes.findIndex((a) => a[1] == k);
  return k.length == 1 ? 7 : r < 0 ? 6 : r;
}
function station(content) {
  return (
    '<section class="kitchen" style="background-image:linear-gradient(#180f1e33,#200d10aa),url(' +
    asset("kitchen.webp") +
    ')">' +
    content +
    "</section>"
  );
}
function pair(a, b) {
  let k = [a % 6, b % 6].sort().join("");
  let i = recipes.findIndex((r) => r[1] === k);
  return i < 0 ? 6 : i;
}
function stove() {
  let p = g.picks,
    items = p.map((j) => g.bag[j]),
    ok = p.length === 2 || (g.last && p.length === 1),
    i = recipe();
  let compatible = (j) =>
    p.length === 1 && j !== p[0] && pair(items[0], g.bag[j]) !== 6;
  let special = items.filter((id) => id >= 6).length;
  let hint = "Escolha dois ingredientes.";
  let pairNames = [
    ...new Set(g.bag.filter((_, j) => compatible(j)).map((id) => parts[id])),
  ];
  if (!g.cooks) hint = "Fogão apagado. Siga pela despensa.";
  else if (!g.bag.length) hint = "Sem ingredientes. Volte à despensa.";
  else if (p.length === 1)
    hint = pairNames.length
      ? "Escolha outra parte para combinar com " + parts[items[0]] + "."
      : g.last
        ? "Empane esta parte ou escolha outra."
        : "Escolha mais uma parte para o caldo.";
  else if (ok) hint = "Toque de novo para retirar uma parte.";
  else if (g.last) hint = "Uma parte para empanar ou duas para combinar.";
  else if (g.bag.length < 2) hint = "Falta uma parte. Busque mais na despensa.";
  let suggested = [];
  g.bag.forEach((a, j) =>
    g.bag.slice(j + 1).forEach((b) => {
      let id = pair(a, b);
      if (
        id !== 6 &&
        !suggested.includes(id) &&
        (!p.length || a === items[0] || b === items[0])
      )
        suggested.push(id);
    }),
  );
  const [name, , f, values, effect] = recipes[i],
    cut = [1, 3, 4].includes(mealKind(i));
  const dishes = suggested.slice(0, 2);
  let preview = ok
    ? "<div class=recipeArt>" +
      items.map(food).join(" + ") +
      "</div><h2>" +
      name +
      "</h2><div class=benefit>" +
      effect +
      "</div><div class=levels>" +
      ["Básico", "No ponto", "Perfeito"]
        .map(
          (level, k) =>
            "<div>" +
            level +
            "<strong>+" +
            values[Math.min(2, k + special)] +
            "</strong></div>",
        )
        .join("") +
      "</div><p>" +
      (special
        ? "★ Bônus de qualidade já incluído."
        : cut
          ? "Mexa três vezes na faixa dourada."
          : "Tire do fogo na faixa dourada.") +
      "</p>"
    : "<h2>" +
      (g.bag.length < 2 ? "Próximo passo" : "Combinações") +
      "</h2>" +
      (g.bag.length < 2
        ? "<p>" + hint + "</p>"
        : dishes
            .map((k) => {
              const [n, key, f] = recipes[k];
              return (
                "<div class=idea>" +
                pic("f41") +
                "<div><strong>" +
                n +
                "</strong><br>" +
                (key
                  ? key
                      .split("")
                      .map((k) => parts[k])
                      .join(" + ")
                  : "Duas partes quaisquer") +
                "</div></div>"
              );
            })
            .join("")) +
      "<p>★ Uma parte especial melhora o prato em um nível.</p>";
  const tray = g.bag
    .map((id, j) =>
      btn(
        "<span class=plate>" +
          food(id) +
          (p.includes(j) ? "<b>✓</b>" : "") +
          "</span><strong>" +
          (id > 5 ? "★ " : "") +
          parts[id] +
          "</strong>",
        "choose(" + j + ")",
        "ingredient " +
          (p.includes(j) ? "picked" : compatible(j) ? "match" : ""),
        !g.cooks,
      ),
    )
    .join("");
  return station(
    "<header><h1>Fogão da Nica</h1><div>Preparos " +
      g.cooks +
      "/2　•　Marmita " +
      g.meals.length +
      "/3</div></header><main class=bench><article class=pantry><h2>" +
      hint +
      '</h2><div class="shelves scroll">' +
      tray +
      "</div><div class=slots>" +
      [0, 1]
        .map(
          (j) =>
            "<span>" +
            (items[j] != null
              ? food(items[j]) + parts[items[j]]
              : g.last && j === 1
                ? "Opcional"
                : "Ingrediente " + (j + 1)) +
            "</span>",
        )
        .join("<b>＋</b>") +
      "</div></article><aside class=notebook>" +
      preview +
      "</aside></main>" +
      row(
        btn(
          opt.auto
            ? "Preparo automático"
            : ok && cut
              ? "Cozinhar • Mexer"
              : "Cozinhar",
          "prepare()",
          "gold",
          !ok || !g.cooks,
        ) +
          btn("Treinar", "cook(0,true)") +
          btn("Caderno", "book()") +
          btn("Sair", "explore()", "dark"),
        "tools",
      ),
  );
}
function choose(j) {
  let p = g.picks;
  if (p.includes(j)) p.splice(p.indexOf(j), 1);
  else {
    if (p.length == 2) p.shift();
    p.push(j);
  }
  go("stove");
}
function prepare() {
  if (g.meals.length == 3)
    pop(
      panel(
        "Substituir qual prato?",
        g.meals
          .map((m, j) =>
            btn(desc(m), "closePop();cook(recipe(),false," + j + ")"),
          )
          .join("") + btn("Voltar", "closePop()"),
      ),
    );
  else cook(recipe());
}
function cook(i, practice = false, replace = -1, automatic = false) {
  const final = g.mode === "fry";
  const items = final
    ? ["rice3", "rice4", "rice5"]
    : practice
      ? [0, 1]
      : g.picks.map((j) => g.bag[j]);
  let cut = [1, 3, 4].includes(mealKind(i));
  mode = "cooking";
  mini = {
    i,
    cut,
    practice,
    replace,
    lead: quiet.matches ? 0.06 : 1.15,
    auto: !lesson && (automatic || (opt.auto && !practice)),
    t: 0,
    hits: 0,
    n: 0,
    x: 0,
    done: false,
  };
  ui.innerHTML = station(
    "<h1>" +
      (final ? "Bolinho de arroz à milanesa" : recipes[i][0]) +
      "</h1><h2>" +
      (mini.auto
        ? "Preparando…"
        : cut
          ? "Mexa na faixa dourada três vezes."
          : "Tire do fogo na faixa dourada!") +
      "</h2>" +
      pot(items, true) +
      "<h2 id=status>" +
      (final
        ? "Arroz + farinha + molho"
        : items.map((id) => parts[id]).join(" + ")) +
      "</h2><div class=bar " +
      (cut
        ? 'style="background:linear-gradient(90deg,#705040 38%,gold 38% 62%,#705040)"'
        : "") +
      "><i id=needle></i></div>" +
      row(
        btn(cut ? "Mexer" : "Tirar do fogo", "kitchenStep()", "big gold") +
          btn(
            "Cancelar",
            g.mode === "fry" ? "go('fry')" : "go('stove')",
            "dark",
          ),
      ),
  );
  focusAt(0);
  if (!cut) cue(4, 0.52, opt.slow ? 0.5 : 1);
}
function tap() {
  let m = mini;
  if (!m || modal || m.lead > 0) return;
  if (m.cut) cue(0, 0.75, 1.3);
  else sound(560, 0.18, 110);
  if (!m.cut)
    return ready(
      m.x < 0.35 || m.x >= 0.82 ? 0 : m.x >= 0.7 - (g.spice ? 0.06 : 0) ? 2 : 1,
    );
  if (Math.abs(m.x - 0.5) <= 0.12) {
    m.hits++;
    sound(800, 0.2, 1300);
    toast("No ponto!");
  } else toast("Fora do ponto!");
  sliceEnd();
}
function sliceEnd() {
  let m = mini;
  m.t = 0;
  m.x = 0;
  if (++m.n == 3) return ready(Math.max(0, m.hits - 1));
  $("#status").textContent =
    "Mexida " + (m.n + 1) + "/3 · " + m.hits + " acertos";
}
function ready(q) {
  if (g.mode === "fry") {
    samples[4].pause();
    return serve();
  }
  samples[4].pause();
  let { practice, i, replace } = mini;
  mini = null;
  if (!practice) {
    q = Math.min(2, q + g.picks.filter((j) => g.bag[j] >= 6).length);
    g.picks.sort((a, b) => b - a).forEach((j) => g.bag.splice(j, 1));
    g.picks = [];
    g.cooked++;
    g.cooks--;
    g.spice = 0;
    if (replace >= 0) g.meals.splice(replace, 1);
    g.meals.push([i, q]);
    g.best[i] = Math.max(q, g.best[i] || 0);
  }
  g.result = [i, q, practice];
  sound(q ? 850 : 160, 0.37, q ? 1400 : 68);
  go("dish");
}
function dish() {
  let [i, q, p] = g.result;
  return panel(
    (p ? "Treino · " : "") + ["Quebrou o galho", "No ponto", "Perfeito!"][q],
    pic("f" + recipes[i][2], "served", "height:34cqh") +
      "<h2>" +
      recipes[i][0] +
      "</h2><p>+" +
      recipes[i][3][q] +
      " " +
      recipes[i][4] +
      "</p>" +
      (p
        ? "Treino grátis"
        : "Guardado na marmita. Escolha antes da próxima batalha.") +
      "<p>" +
      [
        "Era pra duas pessoas. Agora é pra uma.",
        "Vai com fé. E um pouco de sal.",
        "Nem eu sabia que sabia fazer isso.",
      ][q] +
      "</p>" +
      btn("Voltar ao fogão", "go('stove')"),
  );
}
const combatGuide =
  panGuide +
  "<h2>Efeitos de combate</h2><p>Cartas só aplicam efeitos se tirarem PV. Fora da magia, apare ou bloqueie todo o dano para evitar o efeito. Canja e Salada limpam os efeitos ativos. A energia já perdida não volta.</p><p>Veneno tira 3 PV do alvo por 3 turnos ou 2 PV da Nica por 2 turnos, após agir. Ignora guarda. Reaplicar renova a duração.</p><p>Paralisia reduz pela metade cada golpe por 2 turnos, arredondando para cima. Nica perde 1 energia por 1 turno.</p><p>Atordoamento cancela uma ação. O alvo resiste nas duas rodadas seguintes. Na Nica, trava um ataque por 1 turno.</p><p>Silêncio impede guarda, apoio e efeitos negativos por 2 turnos. Na Nica, trava cartas sem dano por 1 turno, exceto Canja e Salada. Sempre sobra uma opção se houver carta jogável.</p>";
function book() {
  if (locked || moving) return;
  pop(
    panel(
      "Caderno da Nica",
      (!lesson ? btn("Minha build","loadout()","gold"):"") +
      "<p>" +
        g.deck.length +
        " cartas · " +
        g.exact +
        " cortes exatos · " +
        g.cooked +
        " pratos</p><div class=scroll>" +
        (mode === "battle" ? combatGuide : "") +
        missionNote() +
        recipes
          .map(([n, k, f, a, d], i) =>
            i === 6
              ? ""
              : row(
                  pic("f" + f) +
                    "<p>" +
                    n +
                    " · " +
                    (k
                      ? k
                          .split("")
                          .map((j) => parts[j])
                          .join(" + ")
                      : i == 7
                        ? "1 parte no último fogão"
                        : "qualquer outra dupla") +
                    "<br><small>" +
                    a.join("/") +
                    " " +
                    d +
                    " " +
                    (["✓", "★", "★★"][g.best[i]] || "") +
                    "</small></p>",
                ),
          )
          .join("") +
        (mode !== "battle" ? combatGuide : "") +
        "<h2>Mochila</h2>" +
        row(g.bag.map(part).join(" "), "wrap") +
        "<h2>Baralho</h2>" +
        row(g.deck.map((i) => cards[i][0]).join(" · "), "wrap") +
        "<p>" +
        g.used.join("<br>") +
        "</p></div>" +
        btn("Voltar", "closePop()"),
    ),
  );
}
function finish(ok) {
  if (!ok) recordLoss();
  else if (!lesson && !g.order) localStorage.removeItem(portalKey);
  if (ok) {
    localStorage[clearedKey] = JSON.stringify({
      progress: g.progress,
      memory: g.memory,
    });
    localStorage.removeItem(key);
  }
  g.mode = ok ? "won" : "lost";
  locked = false;
  if (!ok) store();
  render();
}
function receipt() {
  const won = mode === "won";
  return panel(
    won ? "Primeiro a gente come." : "O jantar continua…",
    journey("receipt") +
      pic(won ? "nica5" : "nica1", "", "height:16cqh") +
      (!won && !g.order ? row((g.earned ? "+1 ponto de talento " : "") + btn("Talentos","skillTree()","dark") + portalButton()) : "") +
      "<h2>" +
      region().title +
      " · " +
      g.memory +
      "</h2><p>" +
      g.kills +
      " vitórias · " +
      g.exact +
      " cortes exatos · " +
      g.cooked +
      " pratos<br>" +
      g.parries +
      " aparos · " +
      g.returns +
      " contra-ataques</p>" +
      row(
        (won
          ? ""
          : btn("Repetir andar", "retry('floor')") +
            (g.atRest
              ? btn("Retomar descanso", "retry('rest')", "gold")
              : "")) +
          (g.order ? "" : btn("Nova expedição", "newRun()", "dark")) +
          btn("Menu", "home()"),
      ),
  );
}
let returnFocus = null,
  handSlot = 0,
  aimSlot = 0;
function controls() {
  let items = [
    ...(modal ? pause : ui).querySelectorAll("button:enabled,input"),
  ];
  if (modal) return items;
  if(mode==="stash")return items;
  if (mode === "meal") return items.filter((el) => el.closest(".tray"));
  if (mode === "battle") {
    if (sel >= 0)
      return items.filter((b) => b.matches(".foe,.corner.left button"));
    return items.filter((b) => b.matches(".hand button,.corner.right button"));
  }
  if (mode === "walk")
    return items.filter(
      (b) =>
        b.matches(".corner button") && b.getAttribute("onclick") === "step(0)",
    );
  if (mode === "cooking") return items.slice(0, 1);
  return items;
}
function focusAt(i) {
  const a = controls();
  document
    .querySelectorAll(".focus")
    .forEach((b) => b.classList.remove("focus"));
  stage.classList.toggle("pad", padMode);
  idx = Math.max(0, Math.min(i, a.length - 1));
  const el = a[idx];
  if (!el) return;
  if (el.matches(".foe")) aimSlot = idx;
  if (el.matches(".hand button"))
    handSlot = [...el.parentElement.children].indexOf(el);
  if (!padMode) return;
  el.classList.add("focus");
  if (mode === "shop") attend(el);
  for (let p = el.parentElement; p && p !== stage; p = p.parentElement) {
    if (
      p.scrollHeight <= p.clientHeight ||
      !["auto", "scroll"].includes(getComputedStyle(p).overflowY)
    )
      continue;
    const box = p.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    if (r.bottom > box.bottom - 6) p.scrollTop += r.bottom - box.bottom + 6;
    else if (r.top < box.top + 6) p.scrollTop += r.top - box.top - 6;
  }
}
function restoreFocus(oldAction) {
  const a = controls();
  if (mode === "battle" && !modal) {
    if (sel >= 0) return focusAt(Math.min(aimSlot, g.en.length - 1));
    let cards = [...ui.querySelectorAll(".hand button")];
    const available = cards.filter((b) => !b.disabled);
    const nearest = available.sort(
      (x, y) =>
        Math.abs(cards.indexOf(x) - handSlot) -
        Math.abs(cards.indexOf(y) - handSlot),
    )[0];
    return focusAt(nearest ? a.indexOf(nearest) : 0);
  }
  focusAt(
    oldAction ? a.findIndex((b) => b.getAttribute("onclick") === oldAction) : 0,
  );
}
function nav(n) {
  let a = controls(),
    b = a[idx],
    horizontal = Math.abs(n) == 1;
  if (!modal && mode === "walk")
    return step(n === -2 ? 0 : n === 2 ? 2 : Math.sign(n));
  if (!b) return;
  if (modal && horizontal && pause.querySelector(".pack")) return focusAt((idx+n+a.length)%a.length);
  if (!modal && mode === "arrange") return deckNav(n, b);
  if (b.type === "range" && horizontal) {
    b.value = +b.value + n * 5;
    b.dispatchEvent(new Event("input"));
    return;
  }
  let scroll = pause.querySelector(".scroll");
  if (modal && scroll && !horizontal && !scroll.querySelector("button")) {
    scroll.scrollTop += n * scroll.clientHeight * 0.35;
    return;
  }
  if (!modal && mode === "battle") {
    if (sel >= 0) {
      if (!horizontal) return n > 0 ? cancel() : focusAt(aimSlot);
      if (g.hand[sel] === 5 && b.matches(".corner.left button"))
        return focusAt(aimSlot);
      if (g.hand[sel] === 5 && idx === 0 && n < 0) return focusAt(a.length - 1);
      return focusAt((idx + n + g.en.length) % g.en.length);
    }
    if (horizontal) return focusAt((idx + n + a.length) % a.length);
    return b.matches(".hand button") ? focusAt(a.length - 1) : restoreFocus();
  }
  // Group controls by their visible row, including wrapped ingredients.
  let rows = [];
  for (let el of a) {
    let r = el.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    let line = rows.find(
      (l) => Math.abs(l.y - y) < Math.min(l.h, r.height) * 0.44,
    );
    if (!line) {
      line = { y, h: r.height, items: [] };
      rows.push(line);
    }
    line.items.push({ el, x });
  }
  rows.sort((u, v) => u.y - v.y);
  let ri = rows.findIndex((l) => l.items.some((t) => t.el === b)),
    line = rows[ri].items.sort((u, v) => u.x - v.x),
    col = line.findIndex((t) => t.el === b);
  if (horizontal && line.length > 1)
    return focusAt(a.indexOf(line[(col + n + line.length) % line.length].el));
  if (
    !modal &&
    mode === "stove" &&
    n === 2 &&
    ri === rows.length - 2 &&
    b.closest(".scroll")
  ) {
    const prepare = a.find((el) => el.getAttribute("onclick") === "prepare()");
    if (prepare) return focusAt(a.indexOf(prepare));
  }
  let next = rows[(ri + Math.sign(n) + rows.length) % rows.length].items,
    x = line[col].x;
  focusAt(
    a.indexOf(next.sort((u, v) => Math.abs(u.x - x) - Math.abs(v.x - x))[0].el),
  );
}
function cancel() {
  if (!modal && mode==="stash") return leaveCache();
  if (!modal && mode === "machine") return leaveWorks();
  if (!modal && mode === "device") return explore();
  if (modal) return closePop();
  if (mode == "battle" && sel >= 0) {
    sel = -1;
    render();
  } else if (mode == "cooking") go(g.mode === "fry" ? "fry" : "stove");
  else settings();
}
function command(k) {
  if (lesson) return coachCommand(k);
  if ($("#studio")) {
    if (["ok", "esc", "start"].includes(k)) {
      unlock();
      full(false);
      if (k !== "esc" && $("#studio").hasAttribute("data-wait")) startStudio();
      else closeStudio();
    }
    return;
  }
  if (activeShot) {
    if (k === "ok") defend();
    if (k === "start" || k === "esc") freeze(!freezeDefense);
    return;
  }
  if (mode === "walk" && !modal && !moving) {
    if(k==="lt")return armory();if (k === "t") return waitPulse();
    if (k === "book") return atlas();
    if (k === "rt") {
      g.rehearse = mode;
      return go("training");
    }
  }

  if (locked || moving) return;
  if (!padMode) {
    padMode = true;
    focusAt(idx);
  }
  unlock();
  if (k == "f") return full();
  if (
    k !== "esc" &&
    !(k === "ok" && controls()[idx]?.getAttribute("onclick") === "full()")
  )
    full(false);
  if (k == "esc") return cancel();
  if (k == "start") return modal ? closePop() : settings();
  if (typeof k == "number") return nav(k);
  if (k == "ok") {
    let b = controls()[idx];
    if (!modal && mode == "cooking") kitchenStep();
    else if (!modal && mode == "walk") step(0);
    else b?.click();
    return;
  }
  if (modal) return;
  if (k == "t" && mode === "battle" && sel < 0) endTurn();
  if (k == "book" && mode != "home" && !mini) book();
  if ((k == "lt" || k == "rt") && mode == "battle" && sel >= 0) {
    let a = [...ui.querySelectorAll(".foe")],
      j = a.indexOf(controls()[idx]);
    focusAt(
      controls().indexOf(a[(j + (k == "lt" ? -1 : 1) + a.length) % a.length]),
    );
  }
}
document.addEventListener("pointerdown", () => {
  unlock();
  padMode = false;
  stage.classList.remove("pad");
  document
    .querySelectorAll(".focus")
    .forEach((b) => b.classList.remove("focus"));
});
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("#studio")) return;
    if (e.isTrusted && !e.target.closest('button[onclick="full()"]'))
      full(false);
    if (e.target.closest(".ingredient")) cue(5, 0.65, 0.8);
    else if (e.target.closest("button:not(.card):not(.foe)"))
      sound(480, 0.055, 260);
  },
  true,
);
document.addEventListener("keydown", (e) => {
  let k = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -2,
    ArrowDown: 2,
    Enter: "ok",
    Space: "ok",
    Escape: "esc",
    KeyT: "t",
    KeyF: "f",
    KeyC: "book",
    KeyW: -2,
    KeyA: -1,
    KeyD: 1,
  }[e.code];
  if (k) {
    e.preventDefault();
    if (!e.repeat) command(k);
  }
});
let activePad = -1,
  prev = [],
  stick = 0,
  nextRepeat = 0,
  repeatScope = "",
  lastPoll = 0;
const padKeys = [
  "ok",
  "esc",
  "f",
  "t",
  "lt",
  "rt",
  "lt",
  "rt",
  "book",
  "start",
  null,
  null,
  -2,
  2,
  -1,
  1,
];
function poll(t) {
  if (document.hidden) return;
  const pads = Array.from(navigator.getGamepads?.() || []).filter(
    (p) => p && p.connected !== false,
  );
  const down = (b) => b?.pressed || b?.value > 0.55;
  let p =
    pads.find(
      (p) =>
        p.buttons.some(down) ||
        Math.abs(p.axes[0]) > 0.56 ||
        Math.abs(p.axes[1]) > 0.56,
    ) ||
    pads.find((p) => p.index === activePad) ||
    pads[0];
  if (!p) {
    if (activePad >= 0) {
      activePad = -1;
      syncThumb();
    }
    prev = [];
    stick = 0;
    return;
  }
  if (activePad !== p.index) {
    activePad = p.index;
    syncThumb();
    prev = [];
    stick = 0;
    padMode = true;
    focusAt(idx);
  }

  let buttons = p.buttons.map(down),
    [x = 0, y = 0] = p.axes;
  let dir = buttons[12]
    ? -2
    : buttons[13]
      ? 2
      : buttons[14]
        ? -1
        : buttons[15]
          ? 1
          : 0;
  if (!dir && Math.max(Math.abs(x), Math.abs(y)) > (stick ? 0.34 : 0.56)) {
    let axis = Math.abs(x) > Math.abs(y) ? 1 : 2;
    if (stick && Math.abs(Math.abs(x) - Math.abs(y)) < 0.18)
      axis = Math.abs(stick);
    dir = axis * Math.sign(axis === 1 ? x : y);
  }
  const pressed = buttons.findIndex(
    (v, i) => i < 12 && v && !prev[i] && padKeys[i],
  );
  prev = buttons;
  const scope = mode + ":" + !!modal + ":" + (sel >= 0);
  let first = dir !== stick;
  stick = dir;
  if (pressed >= 0 || dir) releaseThumb();
  if (pressed >= 0) {
    repeatScope = "";
    command(padKeys[pressed]);
  } else if (dir && first) {
    repeatScope = scope;
    nextRepeat = t + 410;
    command(dir);
  } else if (
    dir &&
    scope === repeatScope &&
    t >= nextRepeat &&
    (modal || mode !== "walk" || dir === -2) &&
    !moving &&
    !locked
  ) {
    nextRepeat = t + (mode === "walk" && !modal ? 355 : 155);
    command(dir);
  }
  const list = (modal ? pause : ui).querySelector(".scroll");
  if (list && Math.abs(p.axes[3]) > 0.28)
    list.scrollTop += p.axes[3] * Math.min(50, t - lastPoll) * 0.55;
  lastPoll = t;
}
let then = 0,
  fps = 0,
  count = 0;
function loop(t) {
  count++;
  if (t - then > 1000) {
    fps = (1000 * count) / (t - then);
    count = 0;
    then = t;
  }
  requestAnimationFrame(loop);
  let dt = Math.min(0.06, (t - last) / 1000);
  last = t;
  poll(t);
  tickThumb(t);
  if (mode === "story" || lesson) readingTick(dt);
  if (mode === "shop") marketTick(t);
  tracks.forEach((a, i) => {
    let v =
      i == cur && !$("#studio") && !document.hidden
        ? opt.music *
          0.01 *
          (modal
            ? 0.3
            : reading?.voice && (!reading.done || liveBites.size) && opt.voice
              ? 0.55
              : 1)
        : 0;
    a.volume +=
      Math.sign(v - a.volume) * Math.min(Math.abs(v - a.volume), dt * 1.25);
    if (!a.volume && cur != i && !a.paused) a.pause();
  });

  if ((mode == "walk" || mode==="stash") && !modal) {
    view(t);
  }
  if (mini && !modal && !document.hidden) {
    let m = mini;
    if (m.lead > 0) {
      m.lead -= dt;
      if (m.lead <= 0) {
        if (m.auto) return ready(1);
        if (m.cut) $("#status").textContent = "Mexida 1/3";
      }
      return;
    }
    m.t += dt / (lesson ? 1.45 : opt.slow ? 2 : 1);
    if (lesson) m.t = Math.min(m.t, 2.42);
    m.x = m.t / (m.cut ? 1.5 : 3.2);
    $("#needle").style.left = m.x * 100 + "%";
    if (!m.cut) {
      $("#status").textContent =
        m.x < 0.35
          ? "Cru"
          : m.x < 0.7 - (g.spice ? 0.06 : 0)
            ? "Cozido"
            : m.x < 0.82
              ? "Perfeito!"
              : "Queimado";
      if (g.spice)
        $(".bar").style.background =
          "linear-gradient(90deg,#a98978 35%,#459870 35% 64%,#ffd04a 64% 82%,#613124 82%)";
    }
    if (m.x >= 1) m.cut ? sliceEnd() : ready(0);
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    hush();
    tracks.forEach((a) => a.pause());
    if (!lesson && !modal && mini) settings();
  } else music(cur);
});
registerGuests();
home();
studioIntro();
requestAnimationFrame(loop);
