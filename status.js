// Durations count the affected character's remaining turns, including the current one.
const ailments = {
  poison: ["Veneno", "#afff63", "−2 PV ao encerrar"],
  shock: ["Paralisia", "#74efff", "−1 energia"],
  stun: ["Atordoamento", "#ffcc48", "1 ataque travado"],
  mute: ["Silêncio", "#f1a5ff", "apoio travado"],
};
const ailmentKeys = ["poison", "shock", "stun", "mute"];
const afflictions = {
  poison: [2, 4, 7, 11, 19, 22, 28],
  shock: [6, 8, 14, 18, 23, 26, 31],
  stun: [3, 9, 12, 20, 24, 29, 32],
  mute: [10, 13, 15, 16, 17, 21, 25, 27, 30],
};
const hasEffect = (who, key) => !!who.effects?.[key];
function stopped(e) {
  return (
    hasEffect(e, "stun") ||
    (hasEffect(e, "mute") &&
      (e.job ? crewJob(e) !== "attack" : baseIntent(e) < 0))
  );
}
function intent(e) {
  if (stopped(e)) return 0;
  const d = baseIntent(e);
  if (d <= 0 || !hasEffect(e, "shock")) return d;
  const count =
    (e.id >= 6 && e.id < 18) || e.id >= 24
      ? pattern(e).times.length || 1
      : e.id === 0
        ? 3
        : 1;
  return Math.ceil(d / count / 2) * count;
}
function threat(e) {
  if (lesson || e.job || e.kid || hasEffect(e, "mute") || intent(e) <= 0)
    return;
  // Telegraph every special hit. No status on unavoidable area damage.
  if (((e.id >= 6 && e.id < 18) || e.id >= 24) && pattern(e).area) return;
  if ((g.turn + e.id) % (e.leader ? 2 : 3) !== 0) return;
  return ailmentKeys.find((k) => afflictions[k].includes(e.id));
}
function tell(e) {
  if (stopped(e))
    return hasEffect(e, "stun") ? "★ Perde a ação" : "Apoio silenciado";
  const k = threat(e);
  let label = baseTell(e);
  if (hasEffect(e, "shock") && intent(e) > 0) {
    const patternData =
      (e.id >= 6 && e.id < 18) || e.id >= 24 ? pattern(e) : null;
    const hits = patternData?.times.length || (e.id === 0 ? 3 : 1);
    label = patternData?.area
      ? "◆ Use Guarda • " + intent(e)
      : "⚔ " + hits + " × " + intent(e) / hits + " · Aparar";
  }
  return (
    label +
    (k
      ? '<span class="riskFx" style="--tone:' +
        ailments[k][1] +
        '">' +
        ailments[k][0] +
        "</span>"
      : "")
  );
}
function afflict(who, k) {
  if (!k || who.hp <= 0) return;
  who.effects ??= {};
  const duration =
    who === g
      ? k === "poison"
        ? 2
        : 1
      : k === "poison"
        ? 3
        : k === "stun"
          ? 1
          : 2;
  who.effects[k] = duration;
  if (k === "stun" && who !== g) who.steadyUntil = g.turn + 2;
}
function statusPreview(e, i, plan) {
  const k = ailmentKeys[i - 20];
  if (!k || e.hp <= plan.loss) return "";
  if (!plan.loss) return "Bloqueado";
  if (k === "stun" && e.steadyUntil >= g.turn) return "Resiste ao atordoamento";
  return ailments[k][0];
}
function expire(who) {
  for (const k of Object.keys(who.effects || {}))
    if (--who.effects[k] <= 0) delete who.effects[k];
}
function releaseCards() {
  g.stunnedCard = null;
  g.sealed = [];
  const usable = g.hand.filter((i) => cards[i][1] <= g.energy);
  for (const id of g.hand) {
    if (hasEffect(g, "mute") && !cards[id][3] && ![13, 17].includes(id))
      g.sealed.push(id);
  }
  if (hasEffect(g, "stun")) {
    const id = usable
      .filter((i) => cards[i][3] && !g.sealed.includes(i))
      .sort((a, b) => damage(b) - damage(a))[0];
    if (id !== undefined) g.stunnedCard = g.hand.indexOf(id);
  }
  // A debuff must never lock the entire playable hand.
  if (!g.hand.some((id, j) => cards[id][1] <= g.energy && !sealed(j))) {
    g.stunnedCard = null;
    if (!usable.some((id) => !g.sealed.includes(id))) g.sealed = [];
  }
}
function sealed(j) {
  return g.stunnedCard === j
    ? "stun"
    : g.sealed?.includes(g.hand[j])
      ? "mute"
      : null;
}
function cleanse() {
  g.effects = {};
  g.stunnedCard = null;
  g.sealed = [];
}
function ailmentArt(who) {
  const keys = Object.keys(who.effects || {});
  if (!keys.length) return "";
  const isPlayer = who === g;
  const tone = ailments[keys[0]][1];
  const chips = keys
    .map((k) => {
      const [name, color, hint] = ailments[k];
      const desc = isPlayer
        ? (k === "stun" && g.stunnedCard == null) ||
          (k === "mute" && !g.sealed?.length)
          ? "resistiu"
          : hint
        : {
            poison: "−3 PV",
            shock: "½ dano",
            stun: "sem ação",
            mute: "sem apoio",
          }[k];
      return (
        '<span style="--tone:' +
        color +
        '">' +
        (isPlayer ? name + " · " + desc : k === "poison" ? "Veneno −3" : name) +
        " ×" +
        who.effects[k] +
        "</span>"
      );
    })
    .join("");
  if (isPlayer)
    return (
      '<div class="nicaFx" style="--glow:' + tone + '">' + chips + "</div>"
    );
  return (
    '<span class="ailAura fx-' +
    keys[0] +
    '" style="--glow:' +
    tone +
    '"><i></i><i></i><i></i></span><span class="foeFx">' +
    chips +
    "</span>"
  );
}
async function statusTurn(e, j, d, foes) {
  const el = foes[j],
    body = el.querySelector(".mon");
  if (stopped(e)) {
    const [x, y] = point(body);
    labelAt(
      x,
      y,
      hasEffect(e, "stun") ? "TONTO!" : "SHHH!",
      "Ação perdida",
      true,
      1050,
    );
    cue(3, 0.42, 0.8);
    await beat(870);
    return;
  }
  const k = threat(e),
    before = g.hp,
    state = g;
  await enemyAction(e, j, d, foes);
  if (state !== g || !k || !g.hp || before === g.hp) return;
  afflict(g, k);
  const [name, color, hint] = ailments[k];
  labelAt(24, 38, name, hint, false, 1250).style.color = color;
  cue(5, 0.5, 0.65);
  await beat(640);
}
async function poisonTick(who, el) {
  if (!hasEffect(who, "poison") || who.hp <= 0) return;
  const player = who === g,
    loss = player ? 2 : 3;
  who.hp = player ? Math.max(0, who.hp - loss) : who.hp - loss;
  const [x, y] = player ? [21, 39] : point(el.querySelector(".mon"));
  const word = labelAt(x, y, "TSSS!", "Veneno · −" + loss + " PV", false, 1120);
  word.style.color = ailments.poison[1];
  cue(2, 0.46, 0.68);
  if (player)
    ui.querySelector(".top").children[1].innerHTML =
      "♥ " + g.hp + "/48" + bar(g.hp, 48);
  else {
    el.querySelector(".name").innerHTML =
      eLabel({ ...who, hp: Math.max(0, who.hp) }) +
      bar(Math.max(who.hp, 0), who.max);
    if (who.hp <= 0) {
      drop(who);
      el.style.opacity = 0;
    }
  }
  await beat(770);
}
function removeHeld(j) {
  if (j === g.stunnedCard) g.stunnedCard = null;
  else if (g.stunnedCard > j) g.stunnedCard--;
  return g.hand.splice(j, 1)[0];
}
