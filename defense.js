// Base health in the first dungeon. Keep the value on the spawned enemy
// so that resuming a fight never changes its health or phase thresholds.
const commonHP = [28, 34, 30, 38, 32];
const specialHP = [46, 52, 58, 96, 66, 72, 78, 132, 84, 90, 98, 174];
function encounterHP(id, chapter) {
  if (roster.includes(id)) return bossHealth(id, chapter);
  if (id >= 18) return pantry[id - 18][1] + 2 * (chapter - 1);
  if (id === 5) return 65; // Legacy Chef.
  if (id >= 6) return specialHP[id - 6];
  return commonHP[id] + 2 * (chapter - 1);
}
const lootType = (id) =>
  id >= 24
    ? guests[id - 24].food
    : id >= 18
      ? pantry[id - 18][2]
      : id < 6
        ? id
        : [0, 4, 3, 3, 1, 4, 1, 1, 5, 2, 3, 5][id - 6];
const sprite = (id) =>
  id >= 24
    ? "boss" + id
    : id >= 18
      ? "foe" + (id - 18)
      : id < 6
        ? "a" + id
        : "rival" + (id - 6);
const specialMoves = [
  "Estouro da rolha",
  "Azeitona expressa",
  "Apito de chaleira",
  "Tampa sob pressão",
  "Disco de presunto",
  "Concerto em conserva",
  "Peso morto",
  "Firma reconhecida",
  "Baguete bumerangue",
  "Bandeja surpresa",
  "Serviço de gala",
  "Talheres voadores",
];
function classicPattern(e) {
  const i = e.id - 6,
    n = g.turn - 1,
    h = e.hp / e.max;
  const a = (power, ...times) => ({ damage: power * times.length, times });
  const guard = (damage) => ({ damage, times: [], area: damage > 0 });
  if (e.id >= 24) return guestPattern(e, a, guard);
  switch (i) {
    case 0:
      return n % 2 ? a(3, 950, 1800) : a(5, 1150);
    case 1:
      return n % 2 ? a(4, 900, 1480) : a(7, 1600);
    case 2:
      return a(8, 1650);
    case 3:
      return h <= 0.5
        ? n % 2
          ? a(11, 1500)
          : a(4, 900, 1360, 2240)
        : [
            a(10, 1050),
            a(6, 1050, 1770),
            guard(e.hits >= 3 || e.vent ? 5 : 14),
          ][n % 3];
    case 4:
      return n % 2 ? a(9, 1500) : a(4, 1000, 1750);
    case 5:
      return a(3, 940, 1480, 2480);
    case 6:
      return a(5, 1040, n % 2 ? 1750 : 2210);
    case 7:
      return h < 0.3 && n % 3 === 2
        ? guard(g.costs.length >= 3 ? 4 : 12)
        : n % 3 === 1
          ? guard(-9)
          : h <= 0.6
            ? a(5, 1100, 1640, 2550)
            : a(6, 1050, 1700);
    case 8:
      return n % 3 === 0 ? guard(-7) : a(6, 1100, 1790);
    case 9:
      return a(6, n % 2 ? 1400 : 900, 2140);
    case 10:
      return a(4, 1050, 1690, 2690);
    case 11:
      if (h <= 2 / 3 && !e.rested) return guard(0);
      if (h <= 1 / 3)
        return [
          a(4, 1000, 1550, 2450, 3100),
          guard(0),
          guard(Math.max(6, 15 - 3 * g.defenses)),
        ][n % 3];
      return h <= 2 / 3
        ? n % 2
          ? a(7, 1000, 1950)
          : a(e.hits >= 3 ? 8 : 18, 1550)
        : n % 2
          ? guard(-8)
          : a(4, 1000, 1540, 2380);
  }
}
function warning(e) {
  let p = pattern(e);
  if (p.area)
    return (
      "◆ Use Guarda • " + p.damage + (e.id === 9 ? " · 3 acertos aliviam" : "")
    );
  if (p.damage < 0) return "◆ Guarda " + -p.damage;
  if (!p.damage) return "Respiro";
  return (
    "⚔ " +
    p.times.length +
    " × " +
    p.damage / p.times.length +
    " · Aparar" +
    (e.id === 32 && p.damage === 16
      ? " · " + e.hits + "/3"
      : p.damage === 18
        ? " · " + e.hits + "/3"
        : "")
  );
}
function judge(delta, assist) {
  return delta <= 0 && delta >= -(assist ? 154 : 110);
}
let activeShot = null,
  freezeDefense = false;
function defend(now = performance.now()) {
  const s = activeShot;
  if (!s || s.attempt != null || freezeDefense) return;
  let delta = (now - s.start) / s.speed - s.span;
  if (lesson && delta > 0 && $("#pan")?.classList.contains("now")) delta = -70;
  if (delta >= -300 && delta <= 0) {
    if (lesson && !judge(delta, opt.assist)) return;
    s.attempt = delta;
    s.ok = !s.exhausted && judge(delta, opt.assist);
    s.perfect = s.ok && (lesson || delta >= -perfectWindow());
    if (s.ok) {
      s.contact = Math.min(1, Math.max(0, 1 + delta / Math.min(s.span, 690)));
      liftPan();
    }
  }
}
function freeze(v) {
  freezeDefense = v;
  if (!v && activeShot) {
    activeShot.start = performance.now();
    activeShot.signaled = false;
    activeShot.attempt = null;
    activeShot.ok = false;
    activeShot.perfect = false;
  }
  const b = $("#pan");
  if (b) b.textContent = v ? "Pausado" : "Aparar";
}
document.addEventListener("visibilitychange", () => {
  if (activeShot) freeze(document.hidden);
});
function launch(im, id, span, n, total, profile = null) {
  return new Promise((resolve) => {
    const [x, y] = point(im),
      node = document.createElement("div");
    node.className = "flight";
    const bossIndex=roster.indexOf(id);
    const magic=bossIndex>=0&&im.closest(".leader");
    if(magic)bossMotion(im,bossIndex,n);
    node.innerHTML =
      '<div class="missile">' +
      (magic?spell(bossIndex,n):pic(ingredientArt(lootType(id)), "")) +
      '</div><button id="pan">Aparar</button>';
    stage.append(node);
    let b = node.children[1],
      obj = node.firstChild;
    const s = (activeShot = {
      cancel: () => {
        node.remove();
        resolve(false);
      },
      span,
      exhausted: profile && !panReady(profile.cost),
      start: performance.now(),
      speed: lesson ? 1.65 : opt.slow ? 1.45 : 1,
    });
    if(magic){
      node.style.setProperty("--fire",finales[bossIndex][1]);
      node.insertAdjacentHTML("beforeend",'<div class="priming" style="left:'+x+'%;top:'+y+'%">'+swirl([190,94,180,200,138,265,10,280,216,143,14,185][bossIndex])+'</div>');
    }
    let lastSpark=-1;
    node.onpointerdown = (ev) => {
      ev.preventDefault();
      if (freezeDefense) freeze(false);
      else defend();
    };
    function animate(t) {
      if (activeShot !== s) return node.remove();
      if (freezeDefense || document.hidden)
        return requestAnimationFrame(animate);
      if (lesson && !s.ok && t - s.start > (span - 35) * s.speed)
        s.start = t - (span - 35) * s.speed;
      const elapsed = (t - s.start) / s.speed,
        left = span - elapsed,
        f = Math.max(0, Math.min(1, 1 - left / Math.min(span, 690)));
      const block = s.ok
        ? Math.min(1, (f - s.contact) / Math.max(0.0001, 1 - s.contact))
        : 0;
      obj.style.left =
        x +
        (50 - x) * f -
        16 * block +
        (magic&&!quiet.matches ? (n%2?-1:1)*(6+bossIndex%4*4) : id === 10 && n ? 19 : 0) * Math.sin(Math.PI * f) +
        "%";
      obj.style.top =
        y +
        (79 - y) * f -
        23 * block -
        (quiet.matches ? 0 : magic ? [8,22,-6,14][bossIndex%4] : 17) * Math.sin(Math.PI * f) +
        "%";
      obj.style.transform =
        "translate(-50%,-50%) scale(" +
        (0.35 + f) +
        ") rotate(" +
        (quiet.matches ? 0 : f * 285) +
        "deg)";
      if(magic){
        node.lastChild.style.opacity=f?0:.83;
        if(!quiet.matches && f>0 && f<.96 && elapsed-lastSpark>47){
          lastSpark=elapsed;
          const spark=document.createElement("span");
          spark.className="afterCast";
          spark.style.cssText="left:"+obj.style.left+";top:"+obj.style.top+";width:"+(3+6*f)+"cqh";
          node.insertBefore(spark,node.lastChild);
          setTimeout(()=>spark.remove(),245);
        }
      }
      obj.style.visibility = f ? "visible" : "hidden";
      if (left <= 300 && !s.signaled) {
        if (!s.exhausted) sound(850, 0.1, 1100);
        s.signaled = true;
      }
      b.className =
        left <= (opt.assist ? 154 : 110) ? "now" : left <= 300 ? "soon" : "";
      const windowMs = opt.assist ? 154 : 110;
      b.style.setProperty("--p", Math.min(100, 100 * f) + "%");
      b.style.setProperty(
        "--gate",
        100 * (1 - windowMs / Math.min(span, 690)) + "%",
      );
      obj.classList.toggle("glint", left <= windowMs);
      const gold = left <= perfectWindow() && left >= 0;
      b.classList.toggle("perfect", gold && !s.exhausted);
      b.classList.toggle("dry", !!s.exhausted);
      b.textContent = s.exhausted
        ? profile.cost === 2
          ? "Precisa de 2"
          : "Sem carga"
        : s.attempt != null
          ? s.ok
            ? s.perfect
              ? "CLANG!"
              : "TIN!"
            : "Cedo!"
          : gold
            ? "Perfeito!"
            : b.classList.contains("now")
              ? "Agora!"
              : total > 1
                ? "Aparar " + (n + 1) + "/" + total
                : "Aparar";
      if (left > 0) return requestAnimationFrame(animate);
      if(magic)paintHit("blast",s.ok?34:50,s.ok?56:72,s.ok?30:38,50*n,s.ok?0:162);
      activeShot = null;
      node.remove();
      resolve(s.ok ? (s.perfect ? 2 : 1) : 0);
    }
    requestAnimationFrame(animate);
  });
}
async function volley(e, j, d, foe, im, msg) {
  const turnState = g;
  const p =
    (e.id >= 6 && e.id < 18) || e.id >= 24
      ? pattern(e)
      : { times: e.id === 0 ? [1050, 1700, 2540] : [1150] };
  const profile = incomingProfile(e);
  if (profile.kind === "area") p.area = true;
  let perfect = false;
  const beats = p.area ? [1000] : p.times,
    count = beats.length;
  let chain = !p.area,
    sum = 0;
  if (e.id === 9 && p.area) e.vent = false;
  for (let n = 0; n < count; n++) {
    let power = d / count;
    let ok = false;
    if (p.area) {
      msg.textContent = "Pressão ambiental • Guarda automática";
      await beat(900);
    } else
      ok = await launch(
        im,
        e.id,
        beats[n] - (beats[n - 1] || 0),
        n,
        count,
        profile,
      );
    if (turnState !== g) return;
    if (ok) {
      const gold = ok === 2;
      if (!lesson) usePan(profile.cost);
      if (gold){perfect = true;gearPerfect()}
      else if (profile.kind === "magic" && power > g.guard + g.crust + g.reduce)
        e.magicLeak = true;
      g.parries++;
      flare(32, 57, "parry");
      cue(3, 1, gold ? 1.37 : 1);
      if (gold) flare(32, 57, "heavy");
      labelAt(
        33,
        57,
        gold ? "CLANG!" : "TIN!",
        n + 1 + "/" + count + (gold ? " • Perfeito!" : " • Aparou"),
        !gold,
        n + 1 < count ? 440 : 740,
      );
    } else {
      chain = false;
      let before = e.hp,
        damage = absorb(power, e);
      sum += damage;
      reaction(lootType(e.id), damage, power, n, count);
      if (e.hp !== before) {
        let [x, y] = point(im);
        labelAt(x, y, "CRAC!", "Crosta • −3 PV", false);
      }
    }
    if (!g.hp || e.hp <= 0) break;
  }
  if (chain && e.id === 9) e.vent = true;
  if (chain && perfect && g.hp && e.hp > 0) {
    g.returns++;

    let [x, y] = point(im),
      token = transient("missile", pic(ingredientArt(lootType(e.id)), ""), 370);
    token.animate(
      [
        { left: "34%", top: "56%", rotate: "0deg" },
        {
          left: (34 + x) / 2 + "%",
          top: Math.min(56, y) - 9 + "%",
          rotate: "160deg",
        },
        { left: x + "%", top: y + "%", rotate: "330deg" },
      ],
      { duration: 370, fill: "both" },
    );
    await beat(370);
    if (turnState !== g) return;
    let force = Math.min(5, 2 + count) + (g.dining?.i === 3 ? g.dining.v : 0);
    force+=g.tool===7?4:g.tool===1?-1:0;
    if (g.doubleReturn) {
      force *= 2;
      g.doubleReturn = false;
      panRefresh();
    }
    let hit = Math.max(0, force - e.shield);
    e.shield = Math.max(0, e.shield - force);
    flare(x, y, "heavy");
    e.hp -= hit;
    if (e.hp <= 0) drop(e);
    labelAt(
      x,
      y - 8,
      "DEVOLVEU!",
      "−" + hit + " PV" + (e.hp === 0 && !e.job ? " • Corte exato!" : ""),
      false,
    );
    cue(1, 0.84);
    poseTo(
      im,
      e.id < 6 ? asset("ouch"+e.id+".webp") : asset("hurt" + e.id + ".webp"),
      80,
    );
    if (!quiet.matches)
      im.animate(
        [{ scale: 1 }, { scale: 0.78, rotate: "-10deg" }, { scale: 1 }],
        405,
      );
  }
  foe.querySelector(".name").innerHTML =
    eLabel({ ...e, hp: Math.max(0, e.hp) }) + bar(Math.max(0, e.hp), e.max);
  msg.textContent =
    chain && perfect
      ? "Contra-ataque grátis!"
      : sum
        ? "−" + sum + " PV"
        : "Defendido!";
}
function trainingUI() {
  return (
    '<div class="fill col training">' +
    pic("a0", "coach") +
    '<div class="tag">Azul bloqueia • dourado é perfeito. Aperte A, Espaço ou toque.</div>' +
    row(
      btn("Treinar aparo", "practiceParry(1)", "gold") +
        btn("Dupla", "practiceParry(2)") +
        btn("Tripla", "practiceParry(3)") +
        btn(g.rehearse ? "Voltar" : "Seguir", "leavePractice()", "dark"),
    ) +
    "</div>"
  );
}
function leavePractice() {
  if (g.rehearse) {
    let m = g.rehearse;
    delete g.rehearse;
    go(m);
  } else meet([0, 1], true);
}
async function practiceParry(count) {
  if (locked) return;
  locked = ui.inert = true;
  let hits = 0,
    golds = 0;
  for (let i = 0; i < count; i++) {
    const result = await launch($(".coach"), 0, i ? 820 : 1450, i, count);
    if (result) hits++;
    if (result === 2) golds++;
  }
  ui.inert = locked = false;
  cue(hits === count ? 3 : 2);
  $(".training .tag").textContent =
    hits === count && golds
      ? "CLANG! Sequência completa com aparo perfeito!"
      : hits + "/" + count + " • Nica — Bom, já veio descascado.";
  focusAt(hits === count ? 3 : 0);
}
