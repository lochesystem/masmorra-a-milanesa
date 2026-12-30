const exchanges = [
  ["12 moedas", "Para gastar na feira."],
  ["Carta Rolo", "15 de dano por 2 de energia. Quebra escudos."],
  ["Risoto perfeito", "+1 energia por 7 turnos na próxima luta em que comer."],
];
const plumbing = [
  [
    [4, 0, 1, 5, 6, 7],
    [4, 5, 1, 2, 6, 7],
    [4, 5, 6, 2, 3, 7],
  ],
  [
    [4, 0, 1, 5, 9, 10, 6, 7],
    [4, 5, 9, 10, 6, 2, 3, 7],
    [4, 0, 1, 2, 6, 10, 11, 7],
  ],
  [
    [4, 0, 1, 5, 9, 10, 6, 2, 3, 7],
    [4, 8, 9, 5, 1, 2, 6, 10, 11, 7],
    [4, 5, 1, 2, 6, 10, 11, 7],
  ],
];
// Bits clockwise from north. The pump and outlet sit outside the middle row.
const spin = (m) => ((m << 1) & 15) | (m >> 3);
function flow(cells) {
  let wet = new Set(),
    i = 4,
    inlet = 8;
  while (!wet.has(i) && cells[i] & inlet) {
    wet.add(i);
    const out = cells[i] ^ inlet;
    if (out === 2 && i === 7) return { wet, done: true };
    if ((out === 2 && i % 4 === 3) || (out === 8 && i % 4 === 0)) break;
    i += { 1: -4, 2: 1, 4: 4, 8: -1 }[out];
    inlet = spin(spin(out));
  }
  return { wet, done: false };
}
function buildPipes(tier) {
  const choose = (a) => a[Math.floor(rand() * a.length)];
  const route = choose(plumbing[tier]).slice();
  if (rand() < 0.5)
    for (let k = 0; k < route.length; k++)
      route[k] = (route[k] % 4) + 4 * (2 - Math.floor(route[k] / 4));
  const port = (d) => ({ 1: 2, 4: 4, "-4": 1, "-1": 8 })[d];
  const goal = Array.from({ length: 12 }, () => choose([3, 5, 6, 9, 10, 12]));
  route.forEach(
    (i, k) =>
      (goal[i] =
        (k ? port(route[k - 1] - i) : 8) |
        (i === 7 ? 2 : port(route[k + 1] - i))),
  );
  let cells;
  do {
    cells = goal.map((m) => {
      for (let n = Math.floor(rand() * 4); n; n--) m = spin(m);
      return m;
    });
    cells[4] = goal[4];
  } while (
    flow(cells).done ||
    route.filter((i) => cells[i] !== goal[i]).length < 3
  );
  return { cells, goal, route, tier };
}
function selectScrap(delta) {
  g.slot = (g.slot + delta + g.bag.length) % g.bag.length;
  render();
}
function startWorks(t) {
  if (g.pipes || !g.bag.length || (t === 2 && g.meals.length >= 3)) return;
  g.pipes = buildPipes(t);
  go("machine");
  focusAt(4);
}
function leaveWorks() {
  if (g.pipes) {
    g.pipes = null;
    go("machine");
    focusAt(0);
  } else {
    delete g.done[pos()];
    explore();
  }
}
function twist(i) {
  const p = g.pipes;
  if (!p || mode !== "machine") return;
  p.cells[i] = spin(p.cells[i]);
  p.hint = null;
  cue(3, 0.26, 1.3);
  if (!flow(p.cells).done) {
    store();
    render();
    focusAt(i);
    if (!quiet.matches)
      ui.querySelectorAll(".joint svg")[i].animate(
        [{ transform: "rotate(-90deg)" }, { transform: "rotate(0deg)" }],
        { duration: 155, easing: "ease-out" },
      );
    return;
  }
  const t = p.tier;
  if (!g.bag.length || (t === 2 && g.meals.length >= 3)) return leaveWorks();
  const spent = g.bag.splice(g.slot, 1)[0];
  if (t === 0) g.gold += 12;
  if (t === 1) g.deck.push(10);
  if (t === 2) g.meals.push([5, 2]);
  g.done[pos()] = 1;
  g.pipes = null;
  explore();
  sound(420, 0.52, 1100);
  pop(
    panel(
      "Saiu quentinho!",
      row(part(spent) + " → " + exchangeArt(t) + exchanges[t][0]) +
        "<p>" +
        exchanges[t][1] +
        "</p>" +
        btn("Continuar", "closePop()", "gold"),
    ),
  );
}
function pipeHint() {
  const p = g.pipes;
  p.hint = p.route.find((i) => p.cells[i] !== p.goal[i]);
  render();
  focusAt(p.hint);
}
function exchangeArt(t) {
  return t === 0 ? "<b class=token>$</b>" : pic(t === 1 ? "c10" : "f25");
}
function pipeTile(mask, lit, i, hint) {
  const straight = mask === 5 || mask === 10;
  const path = straight ? "M50 0V100" : "M50 0V28 Q50 50 72 50 H100";
  const angle = mask === 5 ? 0 : [3, 6, 12, 9].indexOf(mask) * 90;
  const inner = lit ? "#55ffe7" : "#532833";
  const svg =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" transform="rotate(' +
    angle +
    ' 50 50)">' +
    [
      [48, "#271429"],
      [40, "#a65329"],
      [32, "#ffda85"],
      [21, inner],
      [6, lit ? "white" : "#a06142"],
    ]
      .map(
        ([w, c]) =>
          '<path stroke="' +
          c +
          '" stroke-width="' +
          w +
          '" d="' +
          path +
          '"/>',
      )
      .join("") +
    "</g></svg>";
  return btn(
    svg,
    "twist(" + i + ")",
    "joint " + (lit ? "wet " : "") + (hint ? "guide" : ""),
  ).replace("<button", '<button aria-label="Girar cano ' + (i + 1) + '"');
}
function machine() {
  const p = g.pipes,
    t = p?.tier,
    slot = g.slot || 0;
  const frame = (s) =>
    '<div class="veil"><div class="works" style="background-image:url(' +
    asset("engine.webp") +
    ')">' +
    s +
    "</div></div>";
  if (!g.bag.length)
    return frame(
      "<h1>Máquina de sobras</h1><p>Traga um ingrediente de uma luta para trocar por moedas, uma carta ou um prato.</p>" +
        btn("Voltar", "leaveWorks()"),
    );
  if (!p)
    return frame(
      '<h1>Máquina de sobras</h1><div class="benches"><div class="scrap"><h2>1 · Escolha a sobra</h2>' +
        row(
          btn("◀", "selectScrap(-1)", "", g.bag.length < 2) +
            food(g.bag[slot]) +
            btn("▶", "selectScrap(1)", "", g.bag.length < 2),
        ) +
        "<h2>1 × " +
        parts[g.bag[slot]] +
        "</h2><p>" +
        (g.bag[slot] >= 6
          ? "★ Melhora receitas. Só é gasta ao ligar os canos."
          : "Você só gasta a sobra ao ligar os canos.") +
        '</p></div><div class="scrap"><h2>2 · Escolha o prêmio</h2>' +
        exchanges
          .map(([n, d], i) =>
            btn(
              exchangeArt(i) +
                "<span>" +
                n +
                "<small>" +
                (i === 2 && g.meals.length >= 3
                  ? "Sem espaço para outro prato"
                  : d) +
                "</small></span>",
              "startWorks(" + i + ")",
              "trade cream",
              i === 2 && g.meals.length >= 3,
            ),
          )
          .join("") +
        "</div></div>" +
        btn("Sair sem gastar", "leaveWorks()", "dark"),
    );
  const { wet } = flow(p.cells);
  return frame(
    "<h1>Ligue os canos</h1><div class=conduit><div>" +
      food(g.bag[slot]) +
      "<h2>" +
      parts[g.bag[slot]] +
      " ➜</h2></div><div class=gridpipes>" +
      p.cells.map((m, i) => pipeTile(m, wet.has(i), i, p.hint === i)).join("") +
      "</div><div>" +
      exchangeArt(t) +
      "<h2>➜ " +
      exchanges[t][0] +
      "</h2></div></div><p>" +
      (p.hint != null
        ? "Gire a peça marcada e siga o vapor azul."
        : "Toque ou aperte A para girar. Leve o vapor azul até o prêmio.") +
      "</p>" +
      row(
        btn("Dica", "pipeHint()") +
          btn("Voltar sem gastar", "leaveWorks()", "dark"),
      ),
  );
}
