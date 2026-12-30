// Secondary materials are shared by all instanced pillars on the floor.
const halls = [
  // joinery, edge, secondary light, fog density, construction
  [0x683222, 0xe59043, 0xffdfbe, 0.049, "timber"],
  [0x324764, 0x91ecff, 0xc0edff, 0.057, "mine"],
  [0x562c29, 0xffb247, 0xffdeb1, 0.044, "pipes"],
  [0x507998, 0xc2f5ff, 0xd3eeff, 0.06, "ice"],
  [0x184838, 0xc0af56, 0xfff7cd, 0.038, "glass"],
  [0x482329, 0xd6a04c, 0xffddac, 0.046, "stacks"],
  [0x452128, 0xf5661d, 0xffc693, 0.058, "kiln"],
  [0x433153, 0xe8c584, 0xebe1ff, 0.042, "gallery"],
  [0x742131, 0xf1be55, 0xffe6b5, 0.039, "royal"],
];
function dressHall(T, loader, brick) {
  const i = region().chapter - 1;
  const [trim, gilt, sky, fog, style] = halls[i];
  scene.fog = new T.FogExp2(
    new T.Color(region().tint).multiplyScalar(0.49),
    fog,
  );
  scene.background = scene.fog.color;
  scene.add(new T.HemisphereLight(sky, 0xc9afbe, 1.82));
  const mats = Array.from({ length: 6 }, (_, k) => {
    const map = loader.load(asset("hall" + i + "-" + k + ".webp"));
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    map.colorSpace = T.SRGBColorSpace;
    return new T.MeshLambertMaterial({
      map,
      color: k === 5 ? 0xbcb6bd : 0xffffff,
    });
  });
  let wood = new T.MeshLambertMaterial({ color: trim });
  let edge = new T.MeshLambertMaterial({
    color: gilt,
    emissive: gilt,
    emissiveIntensity: style === "kiln" ? 0.6 : 0.08,
  });
  const seed = (g.worldSeed ^ Math.imul(i + 1, 947)) >>> 0;
  const seq = rng(seed);
  if (opt.light !== 4) pantryFX = pantryLighting(T, mats, wood, edge);
  if (pantryFX) ({ wood, edge } = pantryFX);
  const panels = [0, 1, 2, 3];
  for (let j = 3; j; j--) {
    const k = Math.floor(seq() * (j + 1));
    [panels[j], panels[k]] = [panels[k], panels[j]];
  }
  function face(x, y, dx, dz) {
    // Adjacent bays never repeat. The two sides of a corridor differ.
    const n = dx ? y : x,
      line = dx ? x : y,
      dir = dx + dz > 0 ? 1 : 0;
    const shift = (seed + line * 7 + (dx ? 5 : 0)) >>> 0;
    const step = shift & 1 ? 1 : 3;
    return mats[
      panels[
        (n * step + 2 * dir + (shift >>> 3) + ((n + (shift % 4)) >> 2) * 2) & 3
      ]
    ];
  }
  function frame(X, Z) {
    const radius = style === "glass" ? 0.07 : style === "mine" ? 0.17 : 0.125;
    for (const side of [-1, 1]) {
      const a = X + side * (2 - radius),
        b = Z + 2 - radius;
      brick(wood, a, 1.9, b, 2 * radius, 3.8, 2 * radius);
      if (pantryFX && !i)
        for (const h of [0.19, 0.35, 2.94, 3.09])
          brick(edge, a, h, b, 0.297, 0.063, 0.297);
      if (style === "timber" || style === "mine" || style === "kiln")
        brick(wood, a - side * 0.38, 3.32, b, 0.22, 1.34, 0.22).rotation.z =
          -side * 0.83;
      if (style === "royal" || style === "gallery" || style === "stacks") {
        for (const h of [0.27, 3.28, 3.5])
          brick(edge, a, h, b, 0.4, 0.115, 0.4);
        brick(wood, a, 0.12, b, 0.43, 0.24, 0.43);
      }
      if (style === "pipes" || style === "glass") {
        for (const h of [0.44, 3.24])
          brick(edge, a, h, b, 2 * radius + 0.1, 0.11, 2 * radius + 0.1);
        brick(edge, X + side * 1.47, 3.65, Z, 0.11, 0.12, 4);
      }
      if (style === "ice") {
        const h = 0.28 + seq() * 0.53;
        brick(
          edge,
          a - side * 0.21,
          3.77 - h / 2,
          b,
          0.09,
          h,
          0.09,
        ).rotation.z = 0.12 * side;
      }
    }
    brick(wood, X, 3.74, Z + 2 - radius, 4, 0.2, 2 * radius);
    brick(wood, X + 2 - radius, 3.74, Z, 2 * radius, 0.2, 4);
  }
  return { mats, frame, face, wood };
}
