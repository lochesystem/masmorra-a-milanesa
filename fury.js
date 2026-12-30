// Durations are intervals. The same cumulative schedule drives intent and impact.
const finales = [
  ["Caldeira real", "#ff9b48", [1410, 490, 1120]],
  ["Maré de tinta", "#d193ff", [1050, 1420, 480]],
  ["Chuva de aço", "#ff613e", [1340, 940, 440]],
  ["Fogo de bordo", "#ffa632", [960, 460, 1430]],
  ["Nota de cristal", "#ff83ef", [1590, 680, 590]],
  ["Machados gêmeos", "#a9f575", [1280, 1220, 450]],
  ["Estocada dupla", "#7feaff", [1110, 470, 1300]],
  ["Espiral tóxica", "#84ff60", [1520, 590, 1110]],
  ["Coroa de espinhos", "#ffdc54", [1180, 930, 540]],
  ["Garfo serpente", "#ff6c5d", [1060, 1370, 540]],
  ["Nevasca", "#86f5ff", [1480, 760, 530]],
  ["Gancho solar", "#ff9f40", [920, 550, 1490]],
];
function furious(e) {
  return !!e?.leader && e.hp > 0 && e.hp <= e.max / 2;
}
function furyArt(e) {
  return "rage" + roster.indexOf(e.id);
}
function pattern(e) {
  const p = classicPattern(e);
  if (
    !furious(e) ||
    p.area ||
    p.damage <= 0 ||
    (p.damage >= 16 && p.times.length === 1) ||
    (e.id === 26 && p.times.length < 3)
  )
    return p;
  const idx = roster.indexOf(e.id),
    [name, tint, spans] = finales[idx];
  let intervals =
    g.turn % 2 ? spans.slice() : [spans[0] + 90, spans[2], spans[1]];
  if (p.times.length === 4) intervals.push(660);
  if (p.damage <= 8) intervals = intervals.slice(0, 2);
  const rate = [1.08, 1, 0.94][region().act] || 1;
  let total = 0;
  const times = intervals.map((v) => (total += Math.round(v * rate)));
  return {
    times,
    damage: Math.max(2, Math.round(p.damage / times.length)) * times.length,
    name,
    tint,
    intervals,
  };
}
function awaken() {
  const boss = g.en.find(furious);
  if (!boss) return;
  const i = roster.indexOf(boss.id),
    [name, hue] = finales[i],
    body = ui.querySelector(".leader .mon");
  if (!body) return;
  body.dataset.fury = i;
  emote(body, i);
  body.style.setProperty("--fire", hue);
  poseTo(body, asset(furyArt(boss) + ".webp"), 180);
  if (!boss.awake) {
    boss.awake = true;
    store();
    cue(1, 0.94, 0.67);
    sound(103, 0.7, 560, "triangle");
    const stamp = transient(
      "awaken",
      "<small>FASE II</small><b>" +
        name +
        "</b><small class='quip'>“" +
        actingNotes[i][0] +
        "”</small>",
      1710,
    );
    stamp.style.setProperty("--fire", hue);
    if (!quiet.matches)
      body.animate(
        [
          { scale: 1, filter: "brightness(4)" },
          { scale: 0.63, rotate: "-7deg" },
          { scale: 1.3, rotate: "3deg", filter: "brightness(1.9)" },
          { scale: 1 },
        ],
        { duration: 880 },
      );
  }
}
function furyMark(e) {
  if (!furious(e) || stopped(e)) return "";
  let p = pattern(e);
  if (!p.intervals) return "";
  return (
    '<small class="rhythm" style="color:' +
    p.tint +
    '">' +
    p.intervals
      .map((v, i) => (i === 0 ? "II · ◆" : v > 900 ? "  —  ◆" : " › ◆"))
      .join("") +
    "</small>"
  );
}
function spell(i) {
  return pic("cast" + i, "spell");
}
// Four hand-painted cels per strip. Animation is local to each attack.
function swirl(hue) {
  return (
    '<span class="whorl" style="--shift:' +
    hue +
    'deg"><span class="cels">' +
    pic("vortex", "filmstrip") +
    "</span></span>"
  );
}
function paintHit(name, x, y, size, angle, hue) {
  if (quiet.matches) return;
  const node = transient(
    "painted " + name,
    '<span class="cels">' + pic(name, "filmstrip") + "</span>",
    600,
  );
  node.style.cssText =
    "left:" +
    x +
    "%;top:" +
    y +
    "%;width:" +
    size +
    "cqh;rotate:" +
    angle +
    "deg;--shift:" +
    hue +
    "deg";
}
// Idle acting, windup and follow-through use the boss's own rhythm.
const actingNotes = [
  ["Que falta de etiqueta.", "majesty", 3.6, [-3, -3, -8], [0, 1, 4]],
  ["Cadê a segunda via?!", "panic", 0.55, [7, -5, 13], [-6, 2, -14]],
  ["Um de cada vez!", "quarrel", 1.5, [-6, 1, -15], [7, -3, 14]],
  ["Na mira.", "sniper", 2.9, [1, 2, 0], [-7, -2, -6]],
  ["A nota é minha!", "sing", 2.8, [-3, 4, 6], [0, -8, -8]],
  ["Inspire. Expire.", "zen", 4.2, [0, -6, 0], [0, -1, 0]],
  ["À sua disposição.", "salute", 3.1, [-6, 0, -9], [11, 2, 18]],
  ["Mais uma pitadinha!", "chuckle", 0.79, [1, 3, 12], [-4, -5, -15]],
  ["Só mais um pouquinho…", "inhale", 1.9, [0, -1, -2], [0, 3, 3]],
  ["Ai, meu coração!", "romance", 1.75, [-3, -3, -9], [2, -4, 7]],
  ["Silêncio absoluto.", "glacier", 5, [0, -1, 0], [0, 1, 0]],
  ["Quem apagou a luz?", "dizzy", 2.1, [-6, 4, -17], [6, -1, 18]],
];
function emote(body, i) {
  const [, name, seconds] = actingNotes[i];
  body.style.setProperty("--acting", name);
  body.style.setProperty("--pace", seconds + "s");
  body.style.setProperty("--fire", finales[i][1]);
}
function bossMotion(im, i, n) {
  if (quiet.matches) return;
  const [, , , start, end] = actingNotes[i],
    s = n % 2 ? -1 : 1;
  const pose = ([x, y, a], scale) => ({
    translate: x * s + "cqh " + y + "cqh",
    rotate: a * s + "deg",
    scale,
  });
  im.animate(
    [
      pose([0, 0, 0], 1),
      pose(start, i === 8 ? 1.18 : 0.96),
      pose(end, i === 8 ? 0.87 : 1.09),
      pose([0, 0, 0], 1),
    ],
    {
      duration: [590, 340, 460, 325, 620, 680, 440, 370, 520, 470, 760, 490][i],
      easing: "ease-in-out",
    },
  );
}
