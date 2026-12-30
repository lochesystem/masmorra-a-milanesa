// The tutorial has its own ephemeral run. Only the invitation preference persists.
let lesson = null;
const lessonKey = "milanesa.tutorial.nica";
function offerLesson() {
  pop(
    panel(
      "Primeira vez na cozinha?",
      pic("nica0", "", "height:27cqh") +
        "<p>Eu sou a Nica! Quer experimentar uma luta e preparar um prato comigo?</p><p>É um treino. Pode sair quando quiser.</p>" +
        row(
          btn("Aprender com a Nica", "startLesson(true)", "gold") +
            btn("Pular", "skipInvite()", "dark"),
        ),
    ),
  );
}
function skipInvite() {
  localStorage[lessonKey] = "skip";
  closePop();
  begin();
}
function lessonMap() {
  return {
    w: 11,
    rows: [
      "###########",
      "###########",
      "###########",
      "###########",
      "###########",
      "#.KTA$PFG##",
      "#.#########",
      "#.#########",
      "#.#########",
      "#.#########",
      "###########",
    ],
  };
}
function startLesson(first) {
  closePop();
  unlock();
  localStorage[lessonKey] = "seen";
  const root = document.createElement("aside");
  root.id = "apronGuide";
  root.innerHTML =
    '<div id="spotlight"></div><div id="finger"></div><div id="mentor"></div><button id="leaveLesson">Pular treino</button>';
  stage.append(root);
  lesson = { root, first, prior: g, step: -1 };
  begin();
  advanceLesson();
}
function exitLesson() {
  if (!lesson) return;
  const { first, prior, root } = lesson;
  lesson = null;
  root.remove();
  hush();
  reading = null;
  if (activeShot) {
    activeShot.cancel();
    activeShot = null;
  }
  freezeDefense = false;
  if (modal) closePop();
  if (mini) samples[4].pause();
  ui.inert = false;
  ui.classList.remove("responding");
  moving = mini = null;
  locked = false;
  sel = -1;
  fx.replaceChildren();
  g = prior;
  resetScene();
  builtMap = null;
  if (first) begin();
  else home();
}
const lessonAction = (action) => 'button[onclick="' + action + '"]';
const forward = lessonAction("step(0)");
const lessons = [
  [
    "Mapa",
    ".navigator button",
    "Eu sou o triângulo amarelo! Abra o mapa pra ver onde estamos.",
  ],
  [
    "Mapa",
    "#pause button",
    "A seta mostra pra onde olhamos. Andar revela novos caminhos. Feche o mapa e vamos lá.",
  ],
  [
    "Exploração",
    forward,
    "Avance uma casa. Na aventura, também dá pra andar com o analógico.",
  ],
  [
    "Exploração",
    lessonAction("step(1)"),
    "Parede! Vire à direita. Não vamos empanar o nariz.",
  ],
  [
    "Exploração",
    forward,
    "Pegue a chave de cobre. Ela abre o portão deste andar.",
  ],
  [
    "Armadilha",
    lessonAction("waitPulse()"),
    "Perigo! Espere um turno. As armadilhas alternam entre perigo e passagem livre.",
  ],
  ["Armadilha", forward, "Agora está livre. Passe antes que as latas acordem!"],
  [
    "Combate",
    forward,
    "O Barão Bolor está no caminho. Avance pra começar a luta.",
  ],
  [
    "Combate",
    ".intent",
    "Ali em cima, o próximo golpe. Ele vai tirar seis de vida!",
    "Vi o golpe",
  ],
  [
    "Energia",
    ".corner.left .big",
    "Temos três de energia por turno. O número no canto da carta é o custo.",
    "Ver cartas",
  ],
  [
    "Combate",
    lessonAction("pick(0)"),
    "Escolha Corte. Por uma energia, tiramos seis de vida.",
  ],
  [
    "Combate",
    ".foe",
    "Agora escolha o Barão. Veja a vida que vai sobrar antes de acertar.",
  ],
  [
    "Guarda",
    lessonAction("pick(1)"),
    "Aparar dá cinco de guarda e recarrega a frigideira. Cada projétil aparado gasta uma carga.",
  ],
  [
    "Aparo",
    lessonAction("endTurn()"),
    "A cada rodada volta uma carga. Encerre o turno e apare com A, Espaço ou um toque quando brilhar.",
    "",
    "launch",
  ],
  [
    "Aparo",
    "#pan",
    "Azul bloqueia. Dourado é perfeito e permite devolver o golpe. Aqui o tempo espera por você.",
    "",
    "parry",
  ],
  [
    "Recompensa",
    ".veil .card",
    "Devolvemos o golpe! Dano exato rende uma parte especial. Escolha uma carta de prêmio.",
    "",
    "reward",
  ],
  [
    "Feira",
    forward,
    "Ganhamos cinco moedas. Entre na feira. Falta um alho pro meu risoto.",
  ],
  [
    "Feira",
    lessonAction("buy(0)"),
    "Compre o alho. A feira também compra sobras e recupera vida.",
  ],
  ["Feira", lessonAction("explore()"), "Alho na mochila! Agora saia da feira."],
  [
    "Sobras",
    forward,
    "Dois cogumelos e uma panela só. Vamos trocar a sobra na máquina?",
  ],
  [
    "Sobras",
    lessonAction("startWorks(0)"),
    "Escolha as moedas. Guarde o cogumelo com estrela pra cozinhar!",
  ],
  [
    "Sobras",
    lessonAction("twist(5)"),
    "Gire este cano pra levar o vapor azul até a saída. Deixei os outros no jeito.",
  ],
  [
    "Sobras",
    "#pause button",
    "Pronto! Só gastamos a sobra quando o vapor chegou ao prêmio.",
  ],
  ["Fogão", forward, "Hora do risoto! Entre no fogão."],
  [
    "Ingredientes",
    lessonAction("choose(0)"),
    "Escolha o cogumelo com estrela. Ele melhora o prato em um nível.",
  ],
  [
    "Ingredientes",
    lessonAction("choose(1)"),
    "Agora o alho. Duas partes, uma receita!",
  ],
  [
    "Cozinha",
    lessonAction("prepare()"),
    "Veja o bônus na receita. Comece a cozinhar e espere o ponteiro chegar no dourado.",
  ],
  [
    "Cozinha",
    lessonAction("kitchenStep()"),
    "Tire do fogo na faixa dourada. No treino, o ponteiro espera ali!",
    "",
    "cook",
  ],
  [
    "Marmita",
    ".paper button",
    "Risoto perfeito! Vai pra marmita. Volte ao fogão.",
  ],
  [
    "Marmita",
    lessonAction("explore()"),
    "Cabem três pratos. Saia do fogão pra experimentar o nosso.",
  ],
  [
    "Portão",
    forward,
    "A chave libera o portão. Tem um elite em cada andar e um chefe a cada três!",
    "",
    "gate",
  ],
  [
    "Refeição",
    ".serving",
    "Coma o risoto antes da luta. Ele dá energia extra. Hoje o Sargento vai pegar leve.",
  ],
  [
    "Refeição",
    ".corner.left .big",
    "Quatro de energia! O prato vale pra esta batalha. Vamos treinar a troca de cartas?",
    "Preparar baralho",
    "deck",
  ],
  [
    "Baralho",
    lessonAction("moveCard(0,0)"),
    "A partir do segundo andar, ajuste o baralho. Mande uma cópia de Corte pra reserva.",
  ],
  [
    "Baralho",
    lessonAction("moveCard(1,11)"),
    "Traga Frigideira pro baralho. Na reserva, a carta não vem pra mão.",
  ],
  [
    "Baralho",
    lessonAction("takeDeck()"),
    "Mantenha oito cartas ou mais e pelo menos um ataque. Confirme a seleção.",
    "",
    "finish",
  ],
  [
    "Treino concluído",
    null,
    "Você já sabe cozinhar encrenca! Pra repetir o treino, abra Como jogar no menu.",
    "Concluir",
    "done",
  ],
];
function advanceLesson() {
  if (!lesson) return;
  const t = lesson;
  t.busy = false;
  const [topic, selector, words, cta, kind] = lessons[++t.step];
  t.kind = kind;
  t.target = selector ? document.querySelector(selector) : null;
  const box = $("#mentor");
  $("#leaveLesson").textContent =
    activePad >= 0 ? "B · Pular treino" : "Pular treino";
  const pose =
    kind === "done"
      ? 5
      : kind === "parry"
        ? 3
        : topic === "Armadilha"
          ? 2
          : topic === "Ingredientes"
            ? 1
            : t.step % 3
              ? 0
              : 4;
  const phrase = words
    .split(" ")
    .map((w) => "<span>" + w + "</span>")
    .join(" ");
  t.root.dataset.mode = mode;
  box.innerHTML =
    pic("nica" + pose, "guideNica") +
    '<div class="talk"><strong>Nica　·　' +
    topic +
    '</strong><div class="phrase">' +
    phrase +
    "</div>" +
    (cta
      ? btn(
          kind === "done"
            ? t.first
              ? "Começar aventura"
              : "Voltar ao menu"
            : cta,
          "",
          "gold coachNext",
        )
      : "") +
    "</div>";
  t.cta = box.querySelector("button");
  if (kind === "done") $("#leaveLesson").hidden = true;
  ui.querySelectorAll(".focus").forEach((el) => el.classList.remove("focus"));
  if (t.target)
    t.target.scrollIntoView({ block: "nearest", inline: "nearest" });
  hush();
  beginReading(box.querySelector(".phrase"));
  positionLesson();
  requestAnimationFrame(positionLesson);
}
function positionLesson() {
  if (!lesson) return;
  const { target, root, step, kind } = lesson;
  const box = $("#mentor"),
    ring = $("#spotlight"),
    arrow = $("#finger");
  const bounds = stage.getBoundingClientRect(),
    h = bounds.height,
    w = bounds.width;
  if (!target) {
    root.dataset.pos = "middle";
    ring.hidden = arrow.hidden = true;
    return;
  }
  ring.hidden = arrow.hidden = false;
  const r = target.getBoundingClientRect();
  const x = r.x - bounds.x,
    y = r.y - bounds.y,
    cx = x + r.width / 2,
    cy = y + r.height / 2;
  const pad = h * 0.009;
  Object.assign(ring.style, {
    left: x - pad + "px",
    top: y - pad + "px",
    width: r.width + pad * 2 + "px",
    height: r.height + pad * 2 + "px",
  });
  const side = cx < w * 0.42 ? "right" : cx > w * 0.58 ? "left" : "center";
  const below = cy < h * 0.48;
  root.dataset.pos =
    side === "center" && r.height > h * 0.35
      ? "flank"
      : (below ? "low" : "high") + "-" + side;
  const fromRight = x < w * 0.09 && r.height > h * 0.28;
  const lateral = r.height > h * 0.35 || (cx > w * 0.77 && cy > h * 0.7);
  arrow.style.left =
    (fromRight
      ? x + r.width + h * 0.065
      : lateral
        ? x - h * 0.055
        : Math.min(w - h * 0.05, Math.max(h * 0.05, cx))) + "px";
  arrow.style.top =
    (lateral ? cy : below ? y + r.height + h * 0.06 : y - h * 0.06) + "px";
  arrow.style.rotate = fromRight
    ? "90deg"
    : lateral
      ? "-90deg"
      : below
        ? "180deg"
        : "0deg";
  if (kind === "cook") root.dataset.pos = "high-left";
  if (target.matches(".foe"))
    ((arrow.style.left = x + r.width + h * 0.06 + "px"),
      (arrow.style.rotate = "90deg"));
  if (kind === "cook") arrow.style.top = y - h * 0.045 + "px";
}
window.addEventListener("resize", () => requestAnimationFrame(positionLesson));
function coachCommand(k) {
  if (k === "esc") return exitLesson();
  if (k === "f") return full();
  if (lesson.busy) return;
  const a = lesson.target?.getAttribute("onclick");
  if (
    k === "ok" ||
    (k === 1 && a === "step(1)") ||
    (k === -2 && a === "step(0)") ||
    (k === "book" && a === "atlas()") ||
    (k === "t" && ["waitPulse()", "endTurn()"].includes(a))
  )
    doLesson(lesson.target);
}
document.addEventListener(
  "click",
  (ev) => {
    if (!lesson) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if (ev.target.closest("#leaveLesson")) return exitLesson();
    if (lesson.busy) return;
    if (ev.target.closest("#mentor .phrase")) return finishReading();
    const t = lesson;
    const button = ev.target.closest("button");
    if (
      (t.cta && button === t.cta) ||
      (t.target && t.target.contains(ev.target)) ||
      (t.kind === "reward" && button?.matches(".card"))
    )
      doLesson(button || t.target);
    else if (!quiet.matches)
      $("#finger").animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], 300);
  },
  true,
);
async function doLesson(button) {
  const t = lesson;
  if (!t || t.busy) return;
  if (t.kind === "done") return exitLesson();
  if (t.kind === "parry") {
    defend();
    return;
  }
  if (t.kind === "cook" && mini.x < 0.7) {
    toast("Espere a faixa dourada!");
    return;
  }
  t.busy = true;
  hush();
  reading = null;
  const valid = () => lesson === t;
  if (t.kind === "launch") {
    const im = $(".mon");
    poseTo(im, asset("b4.webp"));
    const flight = volley(g.en[0], 0, 6, $(".foe"), im, $(".msg"));
    advanceLesson();
    await flight;
    if (!valid()) return;
    t.busy = true;
    $("#spotlight").hidden = $("#finger").hidden = true;
    await beat(700);
    if (!valid()) return;
    g.en = [];
    win();
  } else if (t.kind === "gate") {
    g.encounter = "elite";
    meet([6]);
  } else if (t.kind === "deck") arrange(regions[1]);
  else if (t.kind === "finish") {
    cue(3);
  } else if (!t.cta) {
    button.onclick.call(button);
    if (g.pipes && mode === "machine") {
      g.pipes.cells = [3, 3, 3, 3, 10, 5, 10, 10, 3, 3, 3, 3];
      g.pipes.route = [4, 5, 6, 7];
      g.pipes.goal = [3, 3, 3, 3, 10, 10, 10, 10, 3, 3, 3, 3];
      render();
    }
  }
  if (!valid()) return;
  $("#spotlight").hidden = $("#finger").hidden = true;
  $("#mentor").style.visibility = "hidden";
  while (valid() && (moving || locked)) await beat(35);
  await beat(90);
  if (!valid()) return;
  $("#mentor").style.visibility = "";
  advanceLesson();
}
