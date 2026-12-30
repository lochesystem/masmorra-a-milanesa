// Each entry is [enemy art, health, role, strength]. Slots persist while empty.
const brigades = {
  9: [
    [22, 10, "guard", 5],
    [21, 9, "attack", 4],
  ],
  13: [
    [19, 12, "weaken", 2],
    [23, 13, "attack", 5],
  ],
  17: [
    [18, 15, "guard", 7],
    [20, 14, "weaken", 3],
  ],
};
function crewMember(id, slot) {
  const [art, baseHp, job, baseStrength] = brigades[id][slot];
  const tier = region().act;
  const hp = g.lineup
      ? [10, 12, 15][tier] - (job === "attack" ? 1 : 0)
      : baseHp,
    strength = g.lineup
      ? { attack: [4, 5, 5], guard: [5, 6, 7], weaken: [2, 2, 3] }[job][tier]
      : baseStrength;
  return {
    id: art,
    hp,
    max: hp,
    job,
    strength,
    slot,
    shield: 0,
    hits: 0,
    shell: 0,
  };
}
function formBrigade(boss) {
  g.crew = { id: boss.id, returns: [0, 0], weak: 0 };
  boss.leader = true;
  g.en = [crewMember(boss.id, 0), boss, crewMember(boss.id, 1)];
}
function crewJob(e) {
  if (g.crew.id === 17 && e.slot === g.turn % 2) return "attack";
  return e.job;
}
function crewPower(e) {
  return g.crew.id === 17 ? (g.lineup && !region().act ? 4 : 5) : e.strength;
}
function crewIntent(e) {
  switch (crewJob(e)) {
    case "guard":
      return "◆ Chefe +" + e.strength + " de guarda";
    case "weaken":
      return "Seu próximo golpe −" + e.strength;
    default:
      return "⚔ " + crewPower(e) + " · Aparar";
  }
}
function crewDefeat(e) {
  if (e.job) {
    g.crew.returns[e.slot] = g.turn + 3;
    return true;
  }
  if (e.leader) {
    g.crew.returns = [0, 0];
    for (const ally of g.en) if (ally.job) ally.hp = 0;
    for (const el of ui.querySelectorAll(".helper,.vacant")) {
      if (quiet.matches) el.style.opacity = 0;
      else
        el.animate(
          [{ opacity: 1 }, { translate: "0 2cqh", scale: 0.78, opacity: 0 }],
          { duration: 450, delay: 120, fill: "forwards" },
        );
    }
  }
  return false;
}
function crewReturn() {
  if (!g.crew || !g.en.some((e) => e.leader && e.hp > 0)) return;
  g.crew.returns.forEach((due, slot) => {
    if (!due || due > g.turn) return;
    const member = crewMember(g.crew.id, slot);
    g.crew.returns[slot] = 0;
    if (slot) g.en.push(member);
    else g.en.unshift(member);
    const state = g;
    setTimeout(() => {
      if (state !== g || mode !== "battle") return;
      const el = ui.querySelector(".wing" + slot + " .mon");
      if (!el) return;
      const [x, y] = point(el);
      labelAt(x, y - 13, "VOLTEI!", names[member.id], true, 850);
      cue(5, 0.55, 1.15);
      if (!quiet.matches)
        el.animate(
          [
            { opacity: 0, translate: "0 5cqh", scale: 0.6 },
            { opacity: 1, translate: "0 -1cqh", scale: 1.1 },
            { scale: 1 },
          ],
          420,
        );
    }, 45);
  });
}
function crewGaps() {
  return g.crew.returns
    .map((due, slot) => {
      if (!due) return "";
      const m = crewMember(g.crew.id, slot);
      return (
        '<div class="vacant wing' +
        slot +
        '">' +
        pic(sprite(m.id), "") +
        "<span>" +
        names[m.id] +
        "<br>Volta na rodada " +
        due +
        "</span></div>"
      );
    })
    .join("");
}
async function serveBoss(e, foe, im, foes) {
  const guard = crewJob(e) === "guard",
    idx = g.en.findIndex((x) => x.leader && x.hp > 0);
  if (idx < 0) return;
  const boss = g.en[idx],
    target = guard
      ? foes[idx].querySelector(".mon")
      : ui.querySelector(".top img");
  const [x, y] = point(target),
    [a, b] = point(im);
  foe.classList.add("acting");
  prepareStrike(im, e, true);
  ui.querySelector(".msg").textContent =
    names[e.id] +
    (guard
      ? " reforça a guarda do chefe!"
      : " enfraquece o próximo ataque da Nica!");
  cue(5, 0.6, guard ? 1.1 : 0.74);
  if (!quiet.matches) {
    const token = transient("crewSpell", guard ? "◆" : "−" + e.strength, 530);
    token.style.color = guard ? "#83ffdf" : "#ff92e4";
    token.animate(
      [
        { left: a + "%", top: b + "%" },
        { left: (x + a) / 2 + "%", top: Math.max(7, (y + b) / 2 - 15) + "%" },
        { left: x + "%", top: y + "%" },
      ],
      { duration: 510, fill: "both" },
    );
  }
  await beat(510);
  if (guard) {
    boss.shield += e.strength;
    foes[idx].querySelector(".name").innerHTML =
      eLabel(boss) + bar(boss.hp, boss.max);
    foes[idx].classList.add("protected");
  } else g.crew.weak = e.strength;
  flare(x, y, guard ? "guard" : "hurt");
  cue(guard ? 3 : 2, 0.62);
  labelAt(
    guard ? x : 25,
    guard ? y : 26,
    guard ? "CLANG!" : "ATCHIM!",
    guard ? "Guarda +" + e.strength : "Próximo golpe −" + e.strength,
    guard,
    900,
  );
  await beat(750);
  settle(im, e);
  foe.classList.remove("acting");
  foe.querySelector(".intent").textContent = "✓";
}
