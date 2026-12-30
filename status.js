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
    telegraph(e, label) + furyMark(e) +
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
        (isPlayer
          ? '<em class="tinyFx">' +
            drawAilment(k) +
            "</em>" +
            name +
            " · " +
            desc
          : k === "poison"
            ? "Veneno −3"
            : name) +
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
  return '<span class="foeFx">' + chips + "</span>";
}
// The effects share the pose's bounds but live outside the recycled sprite.
function drawAilment(k) {
  const svg = (cls, view, art) =>
    '<svg aria-hidden="true" class="' +
    cls +
    '" viewBox="' +
    view +
    '">' +
    art +
    "</svg>";
  if (k === "mute")
    return svg(
      "hushSign",
      "0 0 100 88",
      `
 <path d="M20 23L49 5 80 23" stroke="#2c1625" stroke-width="6" fill="none"/>
 <rect x="3" y="16" width="94" height="69" rx="13" fill="#864259" stroke="#2e1627" stroke-width="5"/>
 <rect x="5" y="14" width="90" height="65" rx="11" fill="#fff0be" stroke="#311828" stroke-width="4"/>
 <g fill="#673345"><circle cx="14" cy="46" r="3"/><circle cx="86" cy="46" r="3"/></g>
 <path fill="#311929" d="M30 40H38L50 29V64L38 53H30Z"/>
 <path d="M55 39Q62 46 55 53M61 34Q73 46 61 58" fill="none" stroke="#311929" stroke-linecap="round" stroke-width="4"/>
 <g stroke="#e12533" fill="none" stroke-width="6"><circle cx="50" cy="46" r="27"/><path d="M31 27L69 65"/></g>`,
    );
  if (k === "stun") {
    const star = svg(
      "orbitStar",
      "0 0 32 32",
      '<path d="M16 2 20 11 30 12 23 19 25 30 16 24 7 30 9 19 2 12 12 11Z" fill="#ffdc23" stroke="#512333" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 7 17 14 10 15 14 12Z" fill="#fffbd0"/>',
    );
    return (
      '<span class="starRing" aria-hidden="true">' + star.repeat(3) + "</span>"
    );
  }
  if (k === "shock") {
    const bolt = svg(
      "arc",
      "0 0 48 94",
      `<path d="M31 3 5 43 23 40 10 67 24 63 15 91 44 51 29 54 42 27 22 31Z" fill="#ebffff" stroke="#203458" stroke-width="6" stroke-linejoin="round"/><path d="M31 3 5 43 23 40 10 67 24 63 15 91 44 51 29 54 42 27 22 31Z" fill="#f8ffff" stroke="#53eaff" stroke-width="2.5" stroke-linejoin="round"/>`,
    );
    return (
      '<span class="staticBurst" aria-hidden="true">' +
      bolt.repeat(3) +
      "</span>"
    );
  }
  return (
    '<span class="toxicMist" aria-hidden="true">' +
    "<i></i>".repeat(4) +
    "<b></b>".repeat(8) +
    "</span>"
  );
}
function affectedActor(e) {
  const body = actorFrame(e);
  const keys = Object.keys(e.effects || {});
  if (!keys.length) return body;
  return (
    '<span class="fxRig">' + body + keys.map(drawAilment).join("") + "</span>"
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
  const profile = incomingProfile(e);
  e.magicLeak = false;
  await enemyAction(e, j, d, foes);
  const leak = e.magicLeak;
  delete e.magicLeak;
  if (
    state === g &&
    g.hp &&
    before > g.hp &&
    ["acid", "bind", "freeze"].includes(profile.kind)
  ) {
    g.panPenalty = g.turn + 1;
    g.panReason = { acid: "Corrosão", bind: "Enroscou", freeze: "Congelou" }[
      profile.kind
    ];
    labelAt(
      24,
      38,
      g.panReason.toUpperCase() + "!",
      "−1 de capacidade na próxima rodada",
      false,
      1300,
    );
    await beat(480);
  }
  if (state !== g || !k || !g.hp || (before === g.hp && !leak)) return;
  afflict(g, k);
  nicaImpact(k);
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

// Route only combat music through the filter. UI, voice and parry cues stay clear.
const battleAudio = new Map();
function syncHearing() {
  const muted = mode === "battle" && hasEffect(g, "mute");
  for (const id of [2, 4]) {
    let bus = battleAudio.get(id);
    if (!bus && muted && cur === id && ac) {
      const track = tracks[id];
      if (!track.output) continue;
      try {
        const filter = ac.createBiquadFilter(),
          gain = ac.createGain();
        filter.type = "lowpass";
        filter.frequency.value = Math.min(21000, ac.sampleRate * 0.49);
        filter.Q.value = -3;
        filter.connect(gain).connect(ac.destination);
        const source = track.output;
        source.disconnect(ac.destination);
        source.connect(filter);
        bus = { source, filter, gain, active: false };
        battleAudio.set(id, bus);
      } catch {
        continue;
      }
    }
    if (!bus || bus.active === (muted && cur === id)) continue;
    bus.active = muted && cur === id;
    const t = ac.currentTime;
    for (const [param, target] of [
      [
        bus.filter.frequency,
        bus.active ? 490 : Math.min(21000, ac.sampleRate * 0.49),
      ],
      [bus.gain.gain, bus.active ? 0.63 : 1],
    ]) {
      param.cancelScheduledValues(t);
      param.setValueAtTime(Math.max(0.01, param.value), t);
      param.exponentialRampToValueAtTime(
        target,
        t + (bus.active ? 0.24 : 0.46),
      );
    }
  }
}
function clearNicaFX() {
  fx.querySelectorAll(".impactView").forEach((el) => el.remove());
  ui.getAnimations()
    .filter((a) => a.id === "nicaSway")
    .forEach((a) => a.cancel());
}
function electricEdges() {
  // Each line starts on a side wall and races towards the middle of the hand.
  let lines = "";
  for (let j = 0; j < 6; j++) {
    const side = j % 2,
      pass = Math.floor(j / 2);
    const origin = pass === 1 ? 13 : 28;
    const points = [
      [0, origin],
      [26, origin + 42],
      [12, 114],
      [51, 162],
      [29, 151],
      [65, 241],
      [35, 218],
      [46, 310],
      [15, 375],
      [63, 445],
      [41, 431],
      [91, 519],
      [182, 551],
      [160, 519],
      [294, 549],
      [345, 528],
      [414, 550],
      [531, 530],
      [617, 562],
    ];
    const d = points
      .map(
        ([x, y], n) =>
          (n ? "L" : "M") +
          (x + Math.round(14 * Math.sin(n * 11 + j * 31))) +
          " " +
          (y + Math.round(21 * Math.cos(11 * n + j * 13))),
      )
      .join("");
    lines +=
      '<g transform="' +
      (side ? "translate(1280 0) scale(-1 1)" : "") +
      '"><g style="--delay:' +
      (pass * 0.45 + side * 0.09) +
      's"><path class="corona" pathLength="1" d="' +
      d +
      '"/><path pathLength="1" d="' +
      d +
      '"/><path class="branch" pathLength="1" d="M46 310l58 49 -19 -41 75 63 M294 549l46 39 28 -12 62 39"/></g></g>';
  }
  return (
    '<svg viewBox="0 0 1280 640" preserveAspectRatio="none">' + lines + "</svg>"
  );
}
function nicaImpact(k) {
  if (k === "mute") {
    syncHearing();
    return;
  }
  if (quiet.matches) return;
  clearNicaFX();
  const layer = transient("impactView surge-" + k, "", 2200);
  layer.setAttribute("aria-hidden", "true");
  if (k === "poison") {
    for (let i = 0; i < 26; i++) {
      const b = document.createElement("i");
      const x = ((i * 13) % 43) * 0.79;
      b.style.cssText =
        "left:" +
        (i % 2 ? 97 - x : x) +
        "%;--d:" +
        (((i * 137) % 790) - 245) +
        "ms;--s:" +
        (1.6 + ((i * 17) % 11) * 0.53) +
        "cqh;--drift:" +
        (i % 2 ? -1 : 1) * (3 + (i % 6)) +
        "cqh;--speed:" +
        (1220 + ((i * 193) % 535)) +
        "ms";
      layer.append(b);
    }
  } else if (k === "shock") {
    layer.innerHTML = electricEdges();
  } else if (k === "stun") {
    const frame = stage.getBoundingClientRect();
    for (const body of ui.querySelectorAll(".foe .mon")) {
      const pose = body.lastElementChild;
      if (!pose?.src) continue;
      const r = pose.getBoundingClientRect();
      for (const side of [-1, 1]) {
        const copy = new Image();
        copy.src = pose.src;
        copy.style.cssText =
          "--side:" +
          side +
          ";left:" +
          (100 * (r.left - frame.left)) / frame.width +
          "%;top:" +
          (100 * (r.top - frame.top)) / frame.height +
          "%;width:" +
          (100 * r.width) / frame.width +
          "%;height:" +
          (100 * r.height) / frame.height +
          "%";
        layer.append(copy);
      }
    }
    ui.animate(
      [0, -1.1, 1.4, -0.95, 0.83, -0.58, 0.45, -0.21, 0].map((v, i) => ({
        transform:
          "translate(" +
          v +
          "cqh," +
          v * Math.sin(i * 2) * 0.68 +
          "cqh) rotate(" +
          v * 0.38 +
          "deg)",
      })),
      { duration: 545, id: "nicaSway" },
    );
  }
}
