// Costs are per projectile. The same profile powers the telegraph and resolution.
const guardCards = [2, 6, 11, 17, 19, 25, 28];
function panLimit() {
  return (g.dining?.i === 8 ? 4 : 3) + (g.tool===1?1:g.tool===7?-1:0) - (g.panPenalty === g.turn ? 1 : 0);
}
function panLeft() {
  return g.panCharge ?? panLimit();
}
function restorePan(amount) {
  g.panCharge = Math.min(panLimit(), panLeft() + amount);
}
function resetPan() {
  g.panCharge = 3;
  g.panPenalty = 0;
  g.sparePan = false;
  g.doubleReturn = false;
}
function panTurn() {
  const broth = g.dining?.i === 10 && g.turn <= g.dining.v;
  if (g.turn === 1) g.panCharge = panLimit();
  else restorePan(broth ? 2 : 1);
}
function perfectWindow() {
  return (opt.assist ? 83 : 55) + (hasCharm(4)?10:0) + (g?.dining?.i === 9 ? g.dining.v : 0);
}
function incomingProfile(e) {
  const d = intent(e);
  const basic = { kind: "normal", cost: 1, count: 0 };
  if (d <= 0) return basic;
  const p = (e.id >= 6 && e.id < 18) || e.id >= 24 ? pattern(e) : null;
  const count = p ? p.times.length : e.id === 0 ? 3 : 1;
  if (p?.area) return { kind: "area", cost: 0, count: 1 };
  const chapter = region().chapter;
  if (!lesson && !e.job) {
    if (
      chapter >= 4 &&
      !threat(e) &&
      !hasEffect(e, "mute") &&
      g.turn % 3 === 2 &&
      [30, 31].includes(e.id)
    )
      return { kind: e.id === 30 ? "bind" : "freeze", cost: 1, count };
    if (chapter >= 4 && threat(e)) return { kind: "magic", cost: 1, count };
    if (
      chapter >= 4 &&
      !hasEffect(e, "mute") &&
      [19, 22, 23, 29].includes(e.id) &&
      g.turn % 3 === (e.id === 23 ? 2 : 1)
    )
      return { kind: "acid", cost: 1, count };
    if (
      chapter >= 7 &&
      [3, 18, 20].includes(e.id) &&
      g.turn % 4 === 0 &&
      d <= 10
    )
      return { kind: "area", cost: 0, count: 1 };
    if (
      chapter >= 4 &&
      [8, 12, 14, 16].includes(e.id) &&
      g.turn % 3 === (e.id === 12 ? 2 : 0)
    )
      return { kind: "area", cost: 0, count: 1 };
    if (count === 1 && d >= 8 && (e.leader || chapter >= 4 || e.id === 8))
      return { kind: "heavy", cost: 2, count };
  }
  return { ...basic, count };
}
function telegraph(e, label) {
  const p = incomingProfile(e);
  if (!p.count) return label;
  if (p.kind === "area")
    return '<span class="panWarn area">Guarda • ' + intent(e) + "</span>";
  if (p.kind === "normal") return label;
  const what = {
    heavy: "Pesado · 2 cargas",
    magic: "Magia",
    acid: "Corrosivo",
    bind: "Enrosca",
    freeze: "Congela",
  }[p.kind];
  return (
    '<span class="panWarn ' +
    p.kind +
    '">' +
    what +
    "</span> " +
    (p.count > 1 ? p.count + " × " : "") +
    intent(e) / p.count
  );
}
function panMeter() {
  const left = panLeft(),
    max = panLimit();
  return (
    '<div class="panGauge ' +
    (left === 0 ? "empty" : left === 1 ? "warm" : "") +
    '"><span>Frigideira ' +
    left +
    "/" +
    max +
    "</span><div>" +
    Array.from(
      { length: max },
      (_, j) => '<i class="' + (j < left ? "filled" : "") + '"></i>',
    ).join("") +
    "</div>" +
    (g.sparePan
      ? "<b>Reserva</b>"
      : g.doubleReturn
        ? "<b>Rebote ×2</b>"
        : g.panPenalty === g.turn
          ? "<b>" + (g.panReason || "Corrosão") + "</b>"
          : "") +
    "</div>"
  );
}
function panRefresh() {
  const meter = ui.querySelector(".panGauge");
  if (meter) meter.outerHTML = panMeter();
}
function panReady(cost) {
  return panLeft() >= cost || g.sparePan;
}
function usePan(cost) {
  if (panLeft() < cost) g.sparePan = false;
  else g.panCharge = panLeft() - cost;
  panRefresh();
}
function pressure() {
  const list = g.en.map(incomingProfile);
  return (
    list.some((p) => p.kind === "area") ||
    list.reduce((n, p) => n + p.cost * p.count, 0) > panLeft()
  );
}
function emergencyGuard() {
  if (
    !lesson &&
    pressure() &&
    !g.hand.some(
      (id, j) =>
        guardCards.includes(id) && !sealed(j) && cards[id][1] <= g.energy,
    )
  )
    g.hand.push(28);
}
function panCard(i) {
  if (guardCards.includes(i)) restorePan(1);
  if (i === 24) restorePan(2);
  if (i === 25) g.guard += 7;
  if (i === 26) g.doubleReturn = true;
  if (i === 27) g.sparePan = true;
  if (i === 28) g.guard += 5;
}
const panGuide =
  "<h2>Aparo e frigideira</h2><p>Cada projétil aparado gasta 1 carga. A frigideira recupera 1 a cada rodada e 1 por carta de defesa. Sem cargas, use guarda. Improviso aparece por uma rodada se faltar defesa na compra sob pressão.</p><p>Azul bloqueia o dano. Dourado é perfeito. Apare toda a sequência com pelo menos um perfeito para contra-atacar. A reserva cobre um aparo sem carga suficiente.</p><p>Pesado custa 2. Vermelho exige guarda. Magia atravessa o aparo azul com o efeito negativo, exceto se você tiver guarda suficiente. Corrosão, gelo e massa grudenta reduzem a capacidade na próxima rodada se tirarem PV.</p>";
