// Fog, reflected light, highlights, lamp UV coordinates of panel 2.
const inks = [
  ["#563d81", "#8995ce", "#ffbc64", [[0.5, 0.73]]],
  ["#244168", "#85bdd9", "#ffca77", [[0.2, 0.63]]],
  [
    "#662c46",
    "#ba939d",
    "#ff7a26",
    [
      [0.5, 0.75],
      [0.5, 0.25],
    ],
  ],
  ["#406592", "#9ccbe9", "#a5faff", []],
  ["#24535b", "#8bc9a4", "#ffe484", []],
  [
    "#52283f",
    "#bc9e96",
    "#ffbb58",
    [
      [0.17, 0.58],
      [0.83, 0.58],
    ],
  ],
  ["#7a2535", "#bd8989", "#ff662a", []],
  ["#442e73", "#a78cda", "#f9b5ff", []],
  ["#501e46", "#c48b9e", "#ffcd62", []],
];
function tuneLight() {
  let layer = document.getElementById("atmosphere");
  if (layer) layer.remove();
  delete stage.dataset.ink;
  if (
    opt.light === 4 ||
    !g?.region ||
    ![
      "meal",
      "battle",
      "stove",
      "dish",
      "cooking",
      "arrange",
      "shop",
      "machine",
      "camp",
    ].includes(mode)
  )
    return;
  const chapter = region().chapter - 1,
    [fog, air, accent] = inks[chapter];
  stage.style.setProperty("--accent", accent);
  stage.style.setProperty("--air", air);
  stage.style.setProperty("--fog", fog);
  const battle = mode === "battle" || mode === "meal";
  stage.dataset.ink = battle ? "duel" : "rest";
  layer = document.createElement("div");
  layer.id = "atmosphere";
  layer.setAttribute("aria-hidden", "true");
  stage.insertBefore(layer, ui);
  if (quiet.matches || opt.light === 1) return;
  const rand = rng(155 + chapter);
  for (let i = 0; i < (opt.light === 3 ? 26 : 13); i++) {
    const fleck = document.createElement("i");
    const falling = [1, 3, 5].includes(chapter),
      leaf = chapter === 4;
    fleck.style.cssText =
      "left:" +
      rand() * 100 +
      "%;top:" +
      rand() * 88 +
      "%;width:" +
      (leaf ? 1.3 : 0.24 + rand() * 0.48) +
      "cqh;background:" +
      (leaf ? "#cffb89" : chapter === 3 ? "#edffff" : accent) +
      ";animation-duration:" +
      (4 + rand() * 6) +
      "s;animation-delay:-" +
      rand() * 10 +
      "s;animation-direction:" +
      (falling ? "reverse" : "normal");
    layer.append(fleck);
  }
}
function flare(x, y, kind) {
  const layer = document.getElementById("atmosphere");
  if (!layer || quiet.matches || opt.light === 4) return;
  const parry = kind === "parry",
    strong = parry || kind === "heavy";
  const color = {
    parry: "#ffe572",
    hurt: "#ff432b",
    guard: "#70ddff",
    heavy: "#ff9d42",
    cut: "#fff5b5",
  }[kind];
  let glow = document.createElement("div");
  glow.style.cssText =
    "position:absolute;inset:0;background:radial-gradient(ellipse at " +
    x +
    "% " +
    y +
    "%," +
    color +
    "e6,transparent 63%)";
  layer.append(glow);
  glow.animate([{ opacity: 0.9 }, { opacity: 0 }], {
    duration: strong ? 530 : 310,
    fill: "both",
  }).onfinish = () => glow.remove();
  if (opt.light === 1) return;
  if (strong)
    layer.animate(
      [
        { filter: "blur(0)" },
        { filter: "blur(.45cqh)", offset: 0.25 },
        { filter: "blur(0)" },
      ],
      460,
    );
  if (parry) {
    const pan = $(".buckler");
    pan?.animate(
      [
        { filter: "brightness(2.2) drop-shadow(0 0 2cqh #ffdf76)" },
        { filter: "brightness(1)" },
      ],
      470,
    );
  }
  const n = parry ? 18 : strong ? 12 : 7;
  const spray = transient("sparkFan", "", 750);
  spray.style.cssText =
    "position:absolute;left:" +
    x +
    "%;top:" +
    y +
    "%;pointer-events:none;color:" +
    color;
  for (let j = 0; j < n; j++) {
    const ray = document.createElement("i");
    spray.append(ray);
    const angle = (360 * j) / n + 8 * Math.sin(j),
      d = 7 + ((j * 7) % 13);
    ray.animate(
      [
        {
          transform: "rotate(" + angle + "deg) translateX(1cqh) scaleX(.2)",
          opacity: 0,
        },
        {
          transform: "rotate(" + angle + "deg) translateX(" + d * 0.6 + "cqh)",
          opacity: 1,
          offset: 0.2,
        },
        {
          transform:
            "translateY(5cqh) rotate(" +
            angle +
            "deg) translateX(" +
            d +
            "cqh) scaleX(.1)",
          opacity: 0,
        },
      ],
      {
        duration: (strong ? 490 : 320) + j * 8,
        easing: "ease-out",
        fill: "both",
      },
    );
  }
}
