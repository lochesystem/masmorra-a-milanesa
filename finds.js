// The equipped ability only lasts for this expedition. Finishes are permanent.
const toolshed = [
  ["Da Vó", "#ffc363", "Três cargas. A frigideira que começou tudo."],
  ["Ferro bruto", "#b1dcff", "+1 carga máxima. Devolve 1 de dano a menos."],
  [
    "Ra-ta-tacho",
    "#49deff",
    "Primeiro ataque de cada rodada dispara 3 faíscas (+3 de dano).",
  ],
  ["Flambada", "#ff612a", "+2 de dano em ataques de custo 2."],
  ["Geada", "#91faff", "Primeiro ataque que fere na luta aplica paralisia."],
  ["Caldo tóxico", "#a2ff37", "Primeira ferida da luta aplica veneno."],
  ["Morceguita", "#ff486c", "Primeiro aparo perfeito da luta recupera 3 PV."],
  ["Espelho", "#96bfff", "Menos uma carga máxima. Contra-ataques causam +4."],
  ["Ouro fino", "#ffda52", "Primeiro aparo perfeito da luta rende 5 moedas."],
  [
    "Malagueta",
    "#ff712f",
    "Uma vez por rodada, jogar defesa dá +3 ao próximo ataque.",
  ],
  [
    "Ímã de talheres",
    "#ff8dbb",
    "A primeira defesa de cada rodada compra uma carta.",
  ],
  ["Louça real", "#ffe3a3", "Comece a luta com 5 de guarda e uma carta extra."],
  [
    "Fio de plasma",
    "#df73ff",
    "Corte e Filetar ganham +2 de dano e um arco de energia.",
  ],
];
const charms = [
  ["Amolador", 0, "+1 de dano em Corte e Filetar."],
  ["Luva térmica", 6, "Armadilhas causam 2 a menos."],
  ["Colher de pau", 2, "+3 de guarda ao iniciar a luta."],
  ["Garfo de prata", 12, "+3 moedas por vitória."],
  ["Ampulheta", 14, "Janela perfeita 10 ms maior."],
  ["Garrafa térmica", 13, "+2 PV por baú aberto."],
];
const hasCharm = (i) => !!g?.charms?.includes(i);
function collection() {
  try {
    return JSON.parse(localStorage.milanesaEnamel || "[]");
  } catch {
    return [];
  }
}
function forgeArt(id, style = "") {
  let hue = toolshed[id][1];
  return (
    '<span class="forge ' +
    style +
    " t" +
    id +
    '" style="--fire:' +
    hue +
    '">' +
    pic(id ? "tool" + id : "pan1", "steel") +
    (id
      ? swirl([0, 185, 0, 195, 16, 266, 147, 53, 215, 166, 127, 224, 85][id]) +
        Array.from(
          { length: 8 },
          (_, j) => '<i style="--j:' + j + '"></i>',
        ).join("")
      : "") +
    "</span>"
  );
}
// Pivot coordinates are measured in half-resolution sprite pixels.
// x, y, shaft angle, scale, bowl center x/y, aura diameter
const sockets = [
  null,
  [44, 123, 45, 3.45, 110, 65, 154],
  [39, 124, 39, 3.4, 91, 61, 136],
  [40, 122, 40, 3.33, 103, 56, 148],
  [39, 123, 42, 3.36, 99, 59, 153],
  [47, 126, 46, 3.25, 114, 58, 147],
  [44, 126, 47, 3.18, 103, 56, 151],
  [39, 125, 44, 3.22, 104, 56, 156],
  [35, 125, 46, 3.28, 103, 57, 152],
  [44, 135, 41, 3.23, 110, 69, 146],
  [40, 135, 44, 3.17, 106, 69, 153],
  [35, 136, 43, 3.22, 99, 69, 155],
  [39, 136, 47, 3.28, 101, 66, 147],
];
function heldTool() {
  const i = g.skin || g.tool;
  const [x, y, angle, scale, cx, cy, d] = sockets[i];
  const h = i <= 4 ? 164.5 : i <= 8 ? 162 : 174.5;
  const ax = (100 * x) / 192,
    ay = (100 * y) / h;
  const css =
    "width:" +
    (192 * scale) / 4 +
    "%;height:" +
    (h * scale) / 6.2 +
    "%;transform-origin:" +
    ax +
    "% " +
    ay +
    "%;transform:translate(-" +
    ax +
    "%,-" +
    ay +
    "%) rotate(-" +
    angle +
    "deg);--cx:" +
    cx / 1.92 +
    "%;--cy:" +
    (100 * cy) / h +
    "%;--size:" +
    d / 1.92 +
    "%";
  return (
    '<span class="actor skillet grip"><span class="fist">' +
    '<span class="socket" style="' +
    css +
    '">' +
    forgeArt(i, "held") +
    "</span>" +
    pic("pan1", "paw") +
    "</span></span>"
  );
}
function armory(tab = 0, preview = null) {
  if (mode !== "walk" || moving || lesson) return;
  const list = [0, ...(tab ? collection() : g.kit || [])],
    selected = preview ?? (tab ? g.skin : g.tool) ?? 0;
  const data = toolshed[selected],
    equipped = (tab ? g.skin : g.tool) || 0;
  pop(
    '<section class="forgeRoom"><h1>' +
      (tab ? "Acabamentos permanentes" : "Frigideiras da expedição") +
      '</h1><div class="rack">' +
      list
        .map((i) =>
          btn(
            forgeArt(i),
            "armory(" + tab + "," + i + ")",
            i === selected ? "chosen" : "dark",
          ),
        )
        .join("") +
      '</div><div class="rackInfo">' +
      forgeArt(selected) +
      "<div><h2>" +
      data[0] +
      "</h2><p>" +
      (tab
        ? selected
          ? "Só muda o desenho. Poder de " + toolshed[g.tool || 0][0] + "."
          : "Usar o visual da frigideira equipada."
        : data[2]) +
      "</p></div></div><small>" +
      ((g.charms || []).length +
        " utensílios ativos · " +
        collection().length +
        "/12 aparências") +
      "</small>" +
      row(
        btn(
          equipped === selected ? "Em uso" : tab ? "Aplicar" : "Equipar",
          "wear(" + tab + "," + selected + ")",
          "gold",
          equipped === selected,
        ) +
          btn("Minha build", "loadout()") +
          btn(tab ? "Frigideiras" : "Aparências", "armory(" + (1 - tab) + ")") +
          btn("Voltar", "closePop()", "dark"),
      ) +
      "</section>",
  );
  focusAt(list.indexOf(selected));
}
function wear(tab, id) {
  if (mode !== "walk" || !modal) return;
  g[tab ? "skin" : "tool"] = id;
  cue(3, 0.6);
  closePop();
  go("walk");
  armory(tab);
}
function treasureHint(c) {
  return {
    J: "Escolha uma frigideira ou provisões",
    O: "Guardião opcional · prêmio real",
    B: "Provisões · pequena chance de carta rara",
    U: "Escolha um utensílio passivo",
    R: "Pausa segura · cura ou moedas",
  }[c];
}
function visitCache(c, won = false, approach = false) {
  if (won) {
    approach = !!g.guardApproach;
    delete g.guardApproach;
  }
  const k = pos();
  if (g.done[k]) return explore();
  const r = rng(
    (g.worldSeed ^ Math.imul(k + 1, 7529) ^ region().chapter) >>> 0,
  );
  const pick = (a) => a[Math.floor(r() * a.length)];
  if (c === "O" && !won) {
    g.treasure = {
      c,
      k,
      approach,
      guard: true,
      id: pick([18, 19, 20, 21, 22, 23]),
    };
    return go("stash");
  }
  const pans = toolshed
    .map((_, i) => i)
    .slice(1)
    .filter((i) => !g.kit?.includes(i));
  const id = pick(pans),
    second = pick(pans.filter((j) => j !== id)),
    cardId = pick([10, 11, 14, 15, 17, 19, 20, 21, 22, 23, 25, 26]);
  const fresh = charms.map((_, j) => j).filter((j) => !hasCharm(j)),
    ch = pick(fresh);
  const coins = ["money", c === "O" ? 42 : 10 + Math.floor(r() * 9)],
    food = ["part", pick([0, 1, 2, 3, 4, 5]) + (c === "O" ? 6 : 0)];
  let offers =
    c === "R"
      ? [["heal", 12], coins]
      : c === "U"
        ? [["charm", ch], ["charm", pick(fresh.filter((i) => i !== ch))], coins]
        : c === "B"
          ? [pick([coins, ["heal", 6]]), r() < .08 ? ["card", cardId] : food]
          : [["pan", id], ["pan", second], c === "O" ? ["card", cardId] : food];
  offers = offers.filter((a) => a[1] != null && (a[0] !== "heal" || g.hp < 48));
  if (offers.length === 1) offers.push(offers[0][0] === "money" ? food : coins);
  g.treasure = { c, k, approach, offers, won, open: c === "R" };
  go("stash");
}
function fightCache() {
  const a = g.treasure;
  if (!a?.guard || mode !== "stash") return;
  g.guardApproach = a.approach;
  g.prizeGuard = true;
  g.treasure = null;
  g.encounter = "regular";
  meet([a.id], true);
}
function leaveCache() {
  if (mode !== "stash" || g.treasure.won) return;
  leaveVault();
}
function openCache() {
  if (mode !== "stash" || g.treasure.open || g.treasure.guard) return;
  g.treasure.open = true;
  cue(3, 0.7, 0.7);
  go("stash");
  const page = ui.firstElementChild;
  page.classList.add("unsealing");
  page.querySelectorAll(".choice").forEach((b) => (b.disabled = true));
  setTimeout(() => {
    if (page.isConnected) {
      cue(5, 0.9, 1.25);
      page.querySelectorAll(".choice").forEach((b) => (b.disabled = false));
      focusAt(0);
    }
  }, 910);
}
function offerHTML([kind, i], j) {
  const [art, name, info] =
    kind === "pan"
      ? [forgeArt(i), toolshed[i][0], toolshed[i][2]]
      : kind === "charm"
        ? [pic("c" + charms[i][1], ""), charms[i][0], charms[i][2]]
        : kind === "heal"
          ? [
              pic("c13", ""),
              "+" + Math.min(48 - g.hp, i) + " PV",
              "Cura imediata",
            ]
          : kind === "money"
            ? [pic("tool8", ""), i + " moedas", "Para gastar na feira"]
            : kind === "card"
              ? [
                  pic("c" + i, ""),
                  cards[i][0] + " · " + cards[i][1] + " ϟ",
                  cards[i][2] + " · Entrará no baralho.",
                ]
              : [
                  pic(ingredientArt(i), ""),
                  parts[i],
                  "Ingrediente para o fogão.",
                ];
  return btn(
    art + "<b>" + name + "</b><small>" + info + "</small>",
    "takeCache(" + j + ")",
    "choice",
  );
}
function takeCache(j) {
  if (
    mode !== "stash" ||
    !g.treasure.open ||
    g.done[pos()] ||
    !g.treasure.offers[j]
  )
    return;
  const [type, i] = g.treasure.offers[j];
  let note = "";
  if (type === "pan") {
    (g.kit ??= []).push(i);
    g.tool = i;
    g.skin = 0;
    localStorage.milanesaEnamel = JSON.stringify([
      ...new Set([...collection(), i]),
    ]);
    note = toolshed[i][0] + " equipada · visual salvo";
  }
  if (type === "card") {
    g.deck.push(i);
    note = cards[i][0] + " no baralho";
  }
  if (type === "money") {
    g.gold += i;
    note = "+" + i + " moedas";
  }
  if (type === "heal") {
    g.hp = Math.min(48, g.hp + i);
    note = "Descanso · " + g.hp + "/48 PV";
  }
  if (type === "part") {
    g.bag.push(i);
    note = parts[i] + " na mochila";
  }
  if (type === "charm") {
    (g.charms ??= []).push(i);
    note = charms[i][0] + " equipado";
  }
  if (g.treasure.c !== "R") {
    g.opened = (g.opened || 0) + 1;
    if (hasCharm(5)) g.hp = Math.min(48, g.hp + 2);
    if (g.opened === 3) {
      g.hp = Math.min(48, g.hp + 6);
      g.gold += 8;
      note += " · Trio! +8 moedas e até 6 PV";
    }
  }
  g.done[pos()] = 1;
  cue(5);
  leaveVault();
  toast(note);
}
function leaveVault() {
  const glide = g.treasure.approach && !quiet.matches;
  g.treasure = null;
  explore();
  if (!glide || !renderer) return;
  const [x, y] = dirs[g.d];
  const motion = (moving = {
    dx: 0.775 * x,
    dy: 0.775 * y,
    rot: 0,
    start: performance.now(),
  });
  for (const el of ui.children)
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 410 });
  setTimeout(() => {
    if (moving === motion) moving = null;
  }, 310);
}
function enterVault() {
  const page = ui.firstElementChild;
  if (quiet.matches) return;
  page.classList.add("arriving");
  const chest = page.querySelector(".coffer");
  if (!chest || !g.treasure.approach) return;
  const [x, y] = point(chest);
  const shift = ((50 - x) * stage.clientWidth) / 100;
  // Project the world sprite at the exact stopping distance of the dolly.
  const h = 100 / (2 * 3.1 * Math.tan((cam.fov * Math.PI) / 360));
  chest.animate(
    [
      {
        transform:
          "translate(" +
          shift +
          "px," +
          (50 + 0.66 * h - y) +
          "cqh) scale(" +
          (1.9 * h) / 48 +
          "," +
          (1.9 * h) / 40 +
          ")",
        filter: "brightness(1.08)",
      },
      { transform: "translateY(-1.3cqh) scale(1.04)", offset: 0.78 },
      { transform: "none" },
    ],
    { duration: 620, easing: "cubic-bezier(.22,.7,.25,1)" },
  );
}
function stashUI() {
  ensureHall();
  let { c, guard, won, id, open, offers } = g.treasure,
    base = c === "O" ? 8 : c === "B" ? 0 : 4;
  const box =
    '<div class="coffer">' +
    [0, 1, 2, 3].map((i) => pic("coffer" + (i + base), "lid")).join("") +
    "</div>";
  return (
    '<section class="treasury ' +
    (open ? "unlocked" : "") +
    '"><h1>' +
    labels[c] +
    "</h1>" +
    (guard
      ? '<div class="guardPair">' +
        box +
        pic(sprite(id), "warden") +
        "</div>" +
        "<p>" +
        names[id] +
        " protege duas opções de equipamento e uma carta rara.</p>" +
        row(
          btn("Enfrentar", "fightCache()", "gold") +
            btn("Recuar", "leaveCache()", "dark"),
        )
      : (c === "R" ? "" : box) +
        (open
          ? "<p>Escolha uma recompensa" +
            (c === "J" || c === "O"
              ? " · A frigideira escolhida será equipada"
              : "") +
            "</p>" +
            row(offers.map(offerHTML).join(""), "choices")
          : "<p>" +
            treasureHint(c) +
            "</p>" +
            row(
              btn("Abrir", "openCache()", "gold") +
                (won ? "" : btn("Voltar depois", "leaveCache()", "dark")),
            )) +
        (c === "R"
          ? ""
          : "<small>Abra 3 tesouros neste andar para ganhar 8 moedas e até 6 PV · " +
            Math.min(3, g.opened || 0) +
            "/3</small>")) +
    "</section>"
  );
}
function toolBonus(i) {
  if (!cards[i]?.[3]) return 0;
  return (
    (g.tool === 2 && g.proc?.burst !== g.turn
      ? 3
      : g.tool === 3 && cards[i][1] === 2
        ? 2
        : 0) +
    ([0, 5].includes(i) ? (g.tool === 12 ? 2 : 0) + (hasCharm(0) ? 1 : 0) : 0)
  );
}
function firstGear() {
  if (hasCharm(2)) g.guard += 3;
  if (g.tool === 11) {
    g.guard += 5;
    draw(1);
  }
}
function gearCard(i, j) {
  if (
    !guardCards.includes(i) ||
    ![9, 10].includes(g.tool) ||
    g.proc?.support === g.turn
  )
    return;
  (g.proc ??= {}).support = g.turn;
  if (g.tool === 9) g.power += 3;
  else draw(1);
  toast(g.tool === 9 ? "Malagueta · +3 de dano" : "Ímã · +1 carta");
  cue(5, 0.6);
  return true;
}
function toolStrike(e, i, loss) {
  const bonus = toolBonus(i);
  if (g.tool === 2) (g.proc ??= {}).burst = g.turn;
  if (loss > 0 && [4, 5].includes(g.tool) && !g.proc?.infused) {
    (g.proc ??= {}).infused = true;
    afflict(e, g.tool === 4 ? "shock" : "poison");
    toast(g.tool === 4 ? "Geada · Paralisia" : "Caldo tóxico · Veneno");
  }
  if (!bonus || quiet.matches) return;
  const el = ui
    .querySelectorAll(".foe")
    [g.en.indexOf(e)]?.querySelector(".mon");
  if (!el) return;
  const [x, y] = point(el);
  if (g.tool !== 2) return;
  for (let n = 0; n < 3; n++) {
    const dart = transient("buckshot", pic("shell", "shotArt"), 840);
    const tx = x + (n - 1) * 4,
      ty = y + [-4, 5, 0][n];
    dart.animate(
      [
        { left: "86%", top: 66 + n * 2 + "%", scale: 0.45, opacity: 0 },
        {
          left: "78%",
          top: 58 + n * 3 + "%",
          scale: 1.15,
          opacity: 1,
          offset: 0.2,
        },
        { left: tx + "%", top: ty + "%", scale: 0.78, opacity: 1 },
      ],
      { duration: 230, delay: n * 114, fill: "backwards" },
    );
    setTimeout(
      () => {
        dart.remove();
        paintHit("blast", tx, ty, 23, 90 * n, 172);
        cue(1, 0.35, 1.38 + n * 0.16);
      },
      n * 114 + 230,
    );
  }
}
function gearPerfect() {
  if (![6, 8].includes(g.tool) || g.proc?.perfect) return;
  (g.proc ??= {}).perfect = true;
  if (g.tool === 6) g.hp = Math.min(48, g.hp + 3);
  else g.gold += 5;
  toast(g.tool === 6 ? "Morceguita · até +3 PV" : "Ouro fino · +5 moedas");
}
function finishGearRender() {
  if (mode === "battle") {
    ui.querySelectorAll(".hand button").forEach((el, j) => {
      const id = g.hand[j],
        n = toolBonus(id),
        support =
          [9, 10].includes(g.tool) &&
          g.proc?.support !== g.turn &&
          guardCards.includes(id);
      let boost = n
        ? "+" + n
        : support
          ? g.tool === 9
            ? "+3 ATQ"
            : "+1 carta"
          : [4, 5].includes(g.tool) && !g.proc?.infused && cards[id][3]
            ? g.tool === 4
              ? "Raio"
              : "Veneno"
            : "";
      if (boost && !sealed(j) && !g.discard) {
        el.style.setProperty("--fire", toolshed[g.tool || 0][1]);
        el.classList.add("infused");
        el.insertAdjacentHTML(
          "beforeend",
          '<span class="imbue">' + boost + "</span>",
        );
      }
    });
    awaken();
  }
}
function isSeam(k) {
  return !lesson && g.map.seams?.includes(k) && g.map.rows.join("")[k] === "#";
}
function seamArt() {
  return '<svg class="seam" viewBox="0 0 100 100"><path d="M32 0L45 18L40 34L62 51L49 64L53 76L46 98M40 34L23 37L17 44M53 76L77 66L81 55M62 51L71 42L86 40" fill="none" stroke="#331920" stroke-width="3"/><path d="M32 0L45 18L40 34L62 51L49 64L53 76L46 98M40 34L23 37L17 44M53 76L77 66L81 55M62 51L71 42L86 40" fill="none" stroke="#ffed91" stroke-width="1.2"/></svg>';
}
function breakSeam() {
  const [dx, dy] = dirs[g.d],
    x = g.x + dx,
    y = g.y + dy,
    k = x + y * width();
  if (!isSeam(k)) return;
  const r = g.map.rows[y];
  g.map.rows[y] = r.slice(0, x) + "B" + r.slice(x + 1);
  builtMap = null;
  cue(1, 0.85, 0.7);
  explore();
  toast("Atalho secreto · baú descoberto!");
}
function animateSupport() {
  if (quiet.matches) return;
  const hand = [...ui.querySelectorAll(".hand .card")];
  if (g.tool === 10)
    glide(
      hand.at(-1),
      [
        {
          translate: "12cqw -18cqh",
          rotate: "30deg",
          scale: 0.45,
          opacity: 0.15,
        },
        { translate: "0 0", rotate: "0deg", scale: 1, opacity: 1 },
      ],
      550,
    );
  else
    for (let [j, card] of hand.entries())
      if (card.classList.contains("attack"))
        card.animate(
          [
            {
              filter: "brightness(2) drop-shadow(0 0 3cqh #ff7325)",
              translate: "0 -3cqh",
            },
            { filter: "none", translate: "0" },
          ],
          { duration: 630, delay: j * 70 },
        );
}

// Read-only snapshot of the current expedition. Cosmetics survive a new run.
function loadout(tab = 0) {
  if (!g || locked || moving || lesson || activeShot) return;
  const pan = g.tool || 0,
    skin = g.skin || pan,
    kit = g.kit || [],
    trinkets = g.charms || [],
    looks = collection();
  const deck = g.deck,
    res = g.reserve || [],
    battleNow = mode === "battle";
  const tile = (art, name, detail) =>
    "<article>" +
    pic(art, "") +
    "<div><b>" +
    name +
    "</b><small>" +
    detail +
    "</small></div></article>";
  const group = (title, body) =>
    "<h3>" + title + '</h3><div class="packGrid">' + body + "</div>";
  const counts = (pile, draw) =>
    [...new Set(pile)]
      .sort((a, b) => a - b)
      .map((i) => draw(i, pile.filter((j) => j === i).length))
      .join("");
  const bonus = (i) =>
    ([0, 5].includes(i) ? (pan === 12 ? 2 : 0) + (hasCharm(0) ? 1 : 0) : 0) +
    (pan === 3 && cards[i][1] === 2 && cards[i][3] ? 2 : 0);
  const pile = (title, ids) =>
    group(
      title + " · " + ids.length,
      counts(ids, (i, n) =>
        tile(
          "c" + i,
          cards[i][0] +
            " ×" +
            n +
            (ids === deck && bonus(i)
              ? " <em>+" + bonus(i) + " dano</em>"
              : ""),
          "ϟ " + cards[i][1] + " · " + cards[i][2],
        ),
      ) || "<p>Sem cartas na reserva.</p>",
    );
  const utensils = () =>
    group(
      "Utensílios ativos · " + trinkets.length + "/6",
      trinkets
        .map((i) => tile("c" + charms[i][1], charms[i][0], charms[i][2]))
        .join("") || "<p>Procure relicários nos desvios.</p>",
    );
  let content;
  if (tab === 0) {
    const cap = battleNow
      ? panLimit()
      : 3 + (pan === 1 ? 1 : pan === 7 ? -1 : 0);
    const timing = battleNow
      ? perfectWindow()
      : (opt.assist ? 83 : 55) + (hasCharm(4) ? 10 : 0);
    content =
      '<div class="packHero">' +
      forgeArt(skin) +
      "<div><small>FRIGIDEIRA EQUIPADA</small><h2>" +
      toolshed[pan][0] +
      "</h2><p>" +
      toolshed[pan][2] +
      "</p>" +
      (skin !== pan
        ? "<small>Aparência · " + toolshed[skin][0] + "</small>"
        : "") +
      "</div><aside><b>" +
      (battleNow ? panLeft() + "/" : "") +
      cap +
      " cargas</b><span>Aparo perfeito · " +
      timing +
      " ms</span><span>" +
      deck.length +
      " cartas · " +
      g.meals.length +
      "/3 pratos</span></aside></div>" +
      (battleNow && g.buff ? "<p>Prato desta luta · " + g.buff + "</p>" : "") +
      utensils() +
      (trinkets.length < 3
        ? group(
            "Nesta expedição",
            tile(
              "coffer4",
              "Tesouros do andar",
              (g.opened || 0) >= 3
                ? "Bônus de 3 baús recebido."
                : "Abra 3 baús para ganhar 8 moedas e até 6 PV.",
            ) +
              tile(
                "c0",
                "Cortes exatos · " + g.exact,
                "Monstros derrotados · " + g.kills,
              ),
          )
        : "");
  } else if (tab === 1) {
    const attacks = deck.filter((i) => cards[i][3]).length,
      cost = deck.reduce((a, i) => a + cards[i][1], 0);
    content =
      "<p>" +
      attacks +
      " com dano · " +
      (deck.length - attacks) +
      " sem dano · Custo médio " +
      (cost / Math.max(1, deck.length)).toFixed(1).replace(".", ",") +
      " ϟ</p>" +
      pile("Baralho em uso", deck) +
      pile("Reserva", res);
  } else if (tab === 2) {
    content =
      group(
        "Pratos prontos · " + g.meals.length + "/3",
        g.meals
          .map(([i, q]) => {
            const [name, , f, v, effect] = recipes[i];
            return tile(
              "f" + f,
              name + " ★".repeat(q),
              "+" + v[q] + " " + effect,
            );
          })
          .join("") || "<p>Prepare um prato no fogão.</p>",
      ) +
      group(
        "Ingredientes · " + g.bag.length,
        counts(g.bag, (i, n) =>
          tile(
            ingredientArt(i),
            parts[i] + " ×" + n,
            i >= 6 ? "★ Ingrediente nobre" : "Ingrediente comum",
          ),
        ) || "<p>Derrote monstros para coletar ingredientes.</p>",
      );
  } else {
    content =
      group(
        "Frigideiras desta expedição · " + kit.length + "/12 especiais",
        [0, ...kit]
          .map((i) =>
            tile(
              i ? "tool" + i : "pan1",
              toolshed[i][0] + (i === pan ? " · Em uso" : ""),
              toolshed[i][2],
            ),
          )
          .join(""),
      ) +
      group(
        "Aparências permanentes · " + looks.length + "/12",
        looks
          .map((i) =>
            tile(
              "tool" + i,
              toolshed[i][0],
              i === g.skin ? "Aplicada" : "Desbloqueada",
            ),
          )
          .join("") || "<p>Obtenha frigideiras para liberar aparências.</p>",
      );
  }
  pop(
    '<section class="pack"><header><h1>Minha build</h1><span>♥ ' +
      g.hp +
      "/48　$ " +
      g.gold +
      "　Baús neste andar · " +
      (g.opened || 0) +
      "</span>" +
      btn("Fechar", "closePop()", "dark") +
      "</header><nav>" +
      ["Resumo", "Cartas", "Mochila", "Coleção"]
        .map((name, i) =>
          btn(name, "loadout(" + i + ")", i === tab ? "gold" : "dark"),
        )
        .join("") +
      '</nav><div class="scroll packScroll">' +
      content +
      "</div><footer><span>↑ ↓　Rolar　 ·　 ← →　Navegar</span>" +
      (mode === "walk"
        ? btn("Equipar frigideira", "armory()")
        : "<span>Troque a frigideira durante a exploração.</span>") +
      "</footer></section>",
  );
  focusAt(tab + 1);
}
