// The corridor stops just short of the enemy. Match its projected feet and
// height to the first fighter so the change of camera reads as one step.
const approachDistance = 2.85;
const bodies = new WeakMap();
function actorFrame(e) {
  const size = e.job
    ? "height:26cqh;width:20cqw"
    : e.leader
      ? "height:39cqh;width:28cqw"
      : g.boss
        ? "height:43cqh;width:40cqw"
        : g.en.length > 2
          ? "width:21cqw"
          : "";
  return (
    '<span class="mon" style="' +
    size +
    '">' +
    pic(furious(e)?furyArt(e):sprite(e.id), "foePose") +
    "</span>"
  );
}
const requestedPose = new WeakMap();
function poseTo(body, src, ms = 130) {
  if(body.dataset.fury!=null)src=asset("rage"+body.dataset.fury+".webp");
  requestedPose.set(body,src);
  const old = body.lastElementChild;
  if (!old || old.getAttribute("src") === src) return;
  const next = new Image();
  next.className = "foePose";
  next.src = src;
  // Keep the current pose visible until its replacement has decoded.
  if(next.complete && next.naturalWidth) swap();
  else next.decode().then(swap).catch(()=>{});
  function swap(){
    if(!body.isConnected || requestedPose.get(body)!==src || body.lastElementChild!==old)return;
    body.replaceChildren(old, next);
    if (quiet.matches) {
      old.remove();
      return;
    }
    old.getAnimations().forEach((a) => a.cancel());
    old.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: ms,
      fill: "forwards",
    }).onfinish = () => old.remove();
    next.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: ms,
      easing: "ease-out",
    });
  }
}
function prepareStrike(body, e, def) {
  if (e.id >= 6) return poseTo(body, asset("strike" + e.id + ".webp"), 145);
  const release = asset("b" + (def && e.id === 1 ? 7 : e.id) + ".webp");
  if (!quiet.matches && e.id < 2 && !def) {
    poseTo(body, asset("b" + (6 + e.id) + ".webp"), 95);
    setTimeout(() => {
      if (body.isConnected && body.closest(".acting") && e.hp > 0)
        poseTo(body, release, 105);
    }, 155);
  } else poseTo(body, release);
}
function settle(body, e) {
  const from = getComputedStyle(body).transform;
  body
    .getAnimations()
    .filter((a) => !a.animationName)
    .forEach((a) => a.cancel());
  if (e.hp <= 0) return;
  poseTo(body, asset(sprite(e.id) + ".webp"), 175);
  if (!quiet.matches && from !== "none")
    body.animate([{ transform: from }, { transform: "none" }], {
      duration: 290,
      easing: "cubic-bezier(.18,.75,.32,1)",
    });
}
function glide(el, frames, duration, delay = 0) {
  if (!el) return;
  el.animate(frames, {
    duration,
    delay,
    fill: "backwards",
    easing: "cubic-bezier(.22,.72,.32,1)",
  });
}
function stageFight(from) {
  const entering = from !== "battle" && from !== "meal";
  const corridor =
    entering &&
    from === "walk" &&
    renderer &&
    !quiet.matches &&
    g.encounter === "regular";
  const intro = entering && !quiet.matches;
  if (corridor) {
    const canvas = renderer.domElement;
    canvas.hidden = false;
    const fade = canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 345,
      easing: "ease-in-out",
    });
    fade.onfinish = () => {
      if (mode !== "walk") canvas.hidden = true;
    };
  }
  ui.querySelectorAll(".mon").forEach((body, j) => {
    const e = g.en[j],
      saved = bodies.get(e);
    if (saved && !entering) {
      saved.style.cssText = body.style.cssText;
      body.replaceWith(saved);
      body = saved;
      if (!locked) poseTo(body, asset((furious(e)?furyArt(e):sprite(e.id)) + ".webp"), 155);
    } else bodies.set(e, body);
    body.dataset.style = [
      "strut",
      "hovering",
      "tremble",
      "strut",
      "hovering",
      "prowl",
    ][e.id % 6];
    if(e.leader){emote(body,roster.indexOf(e.id));body.dataset.boss=e.id;}
    body.style.animationDelay = (-(performance.now() + j * 830) % 2200) + "ms";
    if (!intro) return;
    const foe = body.closest(".foe");
    const lead = corridor && j === 0;
    let start = "translateY(2cqh) scale(.84)";
    if (lead) {
      const box = stage.getBoundingClientRect(),
        b = body.getBoundingClientRect();
      const pixels =
        box.height /
        (2 * approachDistance * Math.tan((cam.fov * Math.PI) / 360));
      const dx = box.left + box.width / 2 - (b.left + b.width / 2),
        dy = box.top + box.height / 2 + 1.55 * pixels - b.bottom;
      start =
        "translate(" +
        dx +
        "px," +
        dy +
        "px) scale(" +
        (1.9 * pixels) / b.height +
        ")";
    }
    glide(
      body,
      [
        { transform: start, opacity: lead ? 1 : 0 },
        { opacity: 1, offset: 0.27 },
        { transform: "none", opacity: 1 },
      ],
      lead ? 490 : 410,
      lead ? 0 : 90 + j * 68,
    );
    foe.querySelectorAll(".name,.resist,.intent").forEach((el) =>
      glide(
        el,
        [
          { opacity: 0, transform: "translateY(1cqh)" },
          { opacity: 1, transform: "none" },
        ],
        210,
        225 + j * 36,
      ),
    );
  });
  if (quiet.matches) return;
  if (intro) {
    ui.querySelectorAll(".actor").forEach((el) =>
      glide(
        el,
        [
          { transform: "translateY(0)" },
          { transform: "translateY(5cqh)", offset: 0.38 },
          { transform: "none" },
        ],
        485,
      ),
    );
    glide(
      ui.querySelector(".tray"),
      [
        { transform: "translateY(70%)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      310,
      150,
    );
  }
  if (mode === "battle" && from !== "battle") {
    const wait = entering ? 185 : 0;
    ui.querySelectorAll(".hand .card").forEach((card, i) =>
      glide(
        card,
        [
          { transform: "translateY(30cqh) rotate(-7deg)", opacity: 0 },
          { opacity: 1, offset: 0.37 },
          { transform: "none", opacity: 1 },
        ],
        340,
        wait + 32 * i,
      ),
    );
    ui.querySelectorAll(".corner,.msg").forEach((el) =>
      glide(el, [{ opacity: 0 }, { opacity: 1 }], 210, wait + 85),
    );
  }
}
