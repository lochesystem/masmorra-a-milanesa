// A single intermission, only after the first dungeon. Cards in reserve
// belong to this expedition, but are never shuffled into the draw pile.
function arrange(next) {
  g.destination = next.id;
  g.reserve ??= [11, 6];
if(!lesson&&!g.spiceKit){g.reserve.push(20,21,22,23);g.spiceKit=true;}
  if(!lesson&&!g.panKit){g.reserve.push(24,25,26,27);g.panKit=true;}g.beforeDeck = [g.deck.slice(), g.reserve.slice()];
  go("arrange");
}
function moveCard(side, id) {
  const src = side ? g.reserve : g.deck,
    dst = side ? g.deck : g.reserve;
  const pos = src.indexOf(id);
  if (pos < 0) return;
  if (!side && src.length <= 8)
    return toast("Inclua outra carta antes de retirar esta.");
  if (!side && !src.some((i, j) => j !== pos && cards[i][3] && i !== 7))
    return toast("Mantenha um ataque no baralho.");
  const scroll = [...ui.querySelectorAll(".folio")].map((el) => el.scrollTop);
  const at = [
    ...ui.querySelectorAll(".folio")[side].querySelectorAll("button"),
  ].findIndex(
    (el) => el.getAttribute("onclick") === "moveCard(" + side + "," + id + ")",
  );
  src.splice(pos, 1);
  dst.push(id);
  cue(5, 0.55, side ? 1.25 : 0.9);
  go("arrange");
  ui.querySelectorAll(".folio").forEach((el, i) => (el.scrollTop = scroll[i]));
  const origin = ui.querySelectorAll(".folio")[side];
  const list = [...origin.querySelectorAll("button")];
  const next =
    list[Math.min(at, list.length - 1)] || ui.querySelector(".folioCard");
  focusAt(controls().indexOf(next));
}
function resetDeck() {
  [g.deck, g.reserve] = g.beforeDeck.map((pile) => pile.slice());
  go("arrange");
}
function takeDeck() {
  if (
    mode !== "arrange" ||
    g.deck.length < 8 ||
    !g.deck.some((i) => cards[i][3] && i !== 7)
  )
    return;
  const next = regionById(g.destination);
  delete g.destination;
  delete g.beforeDeck;
  enterRegion(next);
}
function arrangeUI() {
  const next = regionById(g.destination);
  function column(pile, side) {
    const stack = [...new Set(pile)]
      .sort((a, b) => a - b)
      .map((id) => {
        const [name, cost, effect] = cards[id],
          amount = pile.filter((i) => i === id).length;
        return btn(
          pic("c" + id, "") +
            "<span><b>" +
            name +
            " ×" +
            amount +
            "</b><small>" +
            effect +
            "</small></span><i>" +
            cost +
            "</i><em>" +
            (side ? "＋" : "−") +
            "</em>",
          "moveCard(" + side + "," + id + ")",
          "folioCard",
        );
      })
      .join("");
    return (
      "<article><h2>" +
      (side ? "Reserva" : "Em jogo") +
      " · " +
      pile.length +
      "</h2><div class=folio>" +
      (stack || "<p>Reserve uma carta para tirá-la da compra.</p>") +
      "</div></article>"
    );
  }
  return (
    "<section class=binder><small>PRÓXIMA PARADA　·　" +
    next.title +
    "</small>" + journey("deck") + "<h1>Baralho da Nica</h1><div class=spread>" +
    column(g.deck, 0) +
    column(g.reserve, 1) +
    "</div><p>Selecione para mover uma cópia. Leve pelo menos 8 cartas e um ataque.</p>" +
    row(
      btn("Desfazer mudanças", "resetDeck()", "dark") +
        btn("Entrar na fase", "takeDeck()", "gold"),
    ) +
    "</section>"
  );
}

function studioIntro() {
  const cover = document.createElement("div"),
    film = document.createElement("video");
  cover.id = "studio";
  film.playsInline = true;
  film.muted = false;
  film.volume = Math.min(1, Math.max(0, (opt.sfx ?? 60) / 100));
  film.disablePictureInPicture = true;
  film.src = asset("studio.mp4");
  cover.append(film);
  const skip = document.createElement("button");
  skip.textContent = "Pular";
  cover.append(skip);
  stage.append(cover);
  film.onended = film.onerror = closeStudio;
  cover.onclick = (event) => {
    unlock();
    full(false);
    if (event.target === skip || !cover.hasAttribute("data-wait")) closeStudio();
    else startStudio();
  };
  startStudio();
}
function startStudio() {
  const cover = $("#studio");
  if (!cover) return;
  const film = cover.firstChild;
  cover.removeAttribute("data-wait");
  cover.querySelector(".playIntro")?.remove();
  film.play().catch((err) => {
    if (!cover.isConnected) return;
    if (err.name !== "NotAllowedError") return closeStudio();
    cover.setAttribute("data-wait", "");
    const btn = document.createElement("button");
    btn.className = "playIntro";
    btn.textContent = "Iniciar com som";
    cover.append(btn);
  });
}
function closeStudio() {
  const el = $("#studio");
  if (!el) return;
  el.firstChild.pause();
  el.remove();
  if (started) music(cur);
  else if(!document.hidden && cur >= 0) tracks[cur].play().catch(()=>{});
}
function pot(items, live = false) {
  return (
    '<div class="stockpot ' +
    (live ? "simmer" : "") +
    '">' +
    pic("f41", "copper") +
    items
      .map(
        (id, j) =>
          '<span class="morsel m' +
          j +
          '">' +
          (typeof id === "string" ? pic(id) : food(id)) +
          "</span>",
      )
      .join("") +
    "<i></i><i></i><i></i></div>"
  );
}
function kitchenStep() {
  if (!mini || mini.lead > 0 || modal) return;
  const potEl = ui.querySelector(".stockpot");
  if (!quiet.matches && potEl)
    potEl.animate(
      [
        { rotate: "0deg" },
        { rotate: "-5deg", translate: "0 -1cqh" },
        { rotate: "3deg" },
        { rotate: "0deg" },
      ],
      245,
    );
  tap();
}

function liftPan() {
  const el = ui.querySelector(".buckler");
  if (!el || quiet.matches) return;
  el.animate(
    [
      { transform: "none" },
      {
        transform: "translate(18cqw,-13cqh) rotate(14deg) scale(1.12)",
        offset: 0.22,
      },
      {
        transform: "translate(17cqw,-11cqh) rotate(9deg) scale(1.05)",
        offset: 0.44,
      },
      { transform: "none" },
    ],
    { duration: 470, easing: "ease-out" },
  );
}
function deckNav(n, b) {
  const cols = [...ui.querySelectorAll(".folio,.binder .row")].map((el) => [
    ...el.querySelectorAll("button"),
  ]);
  let c = cols.findIndex((a) => a.includes(b));
  if (c < 0) return;
  let i = cols[c].indexOf(b);
  if (Math.abs(n) === 1) {
    if (c === 2) i = 1 - i;
    else if (cols[1 - c].length) c = 1 - c;
  } else if (c === 2) {
    c = i && cols[1].length ? 1 : 0;
    i = n > 0 ? 0 : cols[c].length - 1;
  } else {
    i += Math.sign(n);
    if (i < 0 || i >= cols[c].length) {
      i = c;
      c = 2;
    }
  }
  focusAt(controls().indexOf(cols[c][Math.min(i, cols[c].length - 1)]));
}
