// Keep pointer capture on a stable element while each step rebuilds #ui.
const thumb = document.getElementById("thumb");
const thumbModes = ["automático", "ligado", "desligado"];
const coarseInput = matchMedia("(any-pointer: coarse)");
let drag = null;
function syncThumb() {
  const enabled =
    opt.thumb === 1 ||
    (!opt.thumb &&
      activePad < 0 &&
      (navigator.maxTouchPoints > 0 || coarseInput.matches));
  const show = !lesson && mode === "walk" && !modal && enabled;
  if (!show) releaseThumb();
  thumb.hidden = !show;
  stage.classList.toggle("touchWalk", show);
}
function toggleThumb() {
  opt.thumb = ((opt.thumb || 0) + 1) % thumbModes.length;
  saveOpt();
  settings();
  focusAt(
    controls().findIndex(
      (el) => el.getAttribute("onclick") === "toggleThumb()",
    ),
  );
}
function releaseThumb(ev) {
  if (!drag || (ev?.pointerId != null && ev.pointerId !== drag.id)) return;
  const id = drag.id;
  drag = null;
  thumb.removeAttribute("data-dir");
  thumb.style.removeProperty("--tx");
  thumb.style.removeProperty("--ty");
  if (thumb.hasPointerCapture(id)) thumb.releasePointerCapture(id);
}
function steer(ev) {
  if (!drag || drag.id !== ev.pointerId) return;
  const x = ev.clientX - drag.x,
    y = ev.clientY - drag.y,
    r = Math.hypot(x, y);
  const factor = Math.min(1, (drag.size * 0.285) / (r || 1));
  thumb.style.setProperty("--tx", x * factor + "px");
  thumb.style.setProperty("--ty", y * factor + "px");
  let dir = 0;
  if (r > drag.size * (drag.dir ? 0.095 : 0.145)) {
    // Hysteresis near diagonals avoids jitter between a turn and a step.
    const side = Math.abs(x),
      front = Math.abs(y);
    const horizontal =
      drag.dir && Math.abs(side - front) < 0.19 * r
        ? Math.abs(drag.dir) === 1
        : side > front;
    dir = horizontal ? Math.sign(x) : 2 * Math.sign(y);
  }
  if (dir === drag.dir) return;
  drag.dir = dir;
  drag.next = 0;
  thumb.dataset.dir = String(dir);
  tickThumb(performance.now());
}
function tickThumb(now) {
  if (!drag?.dir || now < drag.next || moving || locked) return;
  if (mode !== "walk" || modal || document.hidden) return releaseThumb();
  const { dir, next } = drag;
  if (Math.abs(dir) === 1) {
    drag.next = Infinity;
    step(dir);
    return;
  }
  const reverse = dir === 2;
  const [dx, dy] = dirs[(g.d + (reverse ? 2 : 0)) % 4];
  const k = pos() + dx + dy * width(),
    c = tile(g.x + dx, g.y + dy);
  const event = c === "G" || (labels[c] && !g.done[k]);
  if (c === "#" || (event && (reverse || next))) {
    drag.next = Infinity;
    if (reverse && event) toast("Vire para interagir");
    return;
  }
  drag.next = event ? Infinity : now + (next ? 350 : 440);
  step(0, reverse);
}
thumb.addEventListener("pointerdown", (ev) => {
  if (drag || ev.button !== 0 || thumb.hidden || modal || mode !== "walk")
    return;
  ev.preventDefault();
  const b = thumb.getBoundingClientRect();
  drag = {
    id: ev.pointerId,
    x: b.left + b.width / 2,
    y: b.top + b.height / 2,
    size: b.width,
    dir: 0,
    next: 0,
  };
  thumb.setPointerCapture(ev.pointerId);
  thumb.dataset.dir = "0";
  steer(ev);
});
thumb.addEventListener("pointermove", steer);
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  thumb.addEventListener(type, releaseThumb);
thumb.addEventListener("contextmenu", (e) => e.preventDefault());
for (const type of ["blur", "pagehide", "resize"])
  window.addEventListener(type, releaseThumb);
document.addEventListener("visibilitychange", releaseThumb);
coarseInput.addEventListener("change", syncThumb);
