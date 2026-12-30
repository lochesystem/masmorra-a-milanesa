const floorSongs = [
  "Pé de Pote",
  "Sal e Balanço",
  "Apito a Todo Vapor",
  "Valsa do Congelado",
  "Chorinho em Conserva",
  "Firma Reconhecida",
  "Milonga na Brasa",
  "Talheres à Meia-Noite",
  "A Marcha do Último Pedido",
];

function journey(context) {
  if (lesson || !g.route?.length) return "";
  const small = context === "hud",
    preview = context === "deck";
  const stops = g.route.map(regionById).filter(Boolean);
  const here = stops.findIndex(
    (r) => r.id === (preview ? g.destination : g.region),
  );
  if (here < 0) return "";
  const completed = (r) =>
    g.progress.includes(r.id) ||
    (r.id === g.region &&
      (mode === "exit" ||
        mode === "won" ||
        (g.cleared && (r.boss == null || g.bossBeaten))));
  const crown =
    '<svg viewBox="0 0 32 24" aria-hidden="true"><path fill="#ffce59" stroke="#46182c" stroke-width="2" stroke-linejoin="round" d="M5 21 2 5l8 6 6-10 6 10 8-6-3 16Z"/><path stroke="#a74829" stroke-width="2" d="M6 17h20"/><circle cx="16" cy="12" r="2.3" fill="#b22a39"/></svg>';
  const mark =
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-9" fill="none" stroke="#fff1ba" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const nextBoss = stops.find(
    (r, i) => i >= here && r.boss != null && !completed(r),
  );
  const nodes = stops
    .map((r, i) => {
      const done = completed(r),
        current = i === here && !done,
        boss = r.boss != null;
      const description =
        "Fase " +
        r.chapter +
        (current
          ? preview
            ? ", próxima"
            : ", atual"
          : done
            ? ", concluída"
            : "") +
        (boss ? ", chefe" : "");
      const symbol = current ? pic("a8", "") : done ? mark : r.chapter;
      return (
        '<li aria-label="' +
        description +
        '" class="' +
        (done ? "passed" : current ? "present" : "") +
        (boss ? " royal" : "") +
        '">' +
        (boss ? crown : "") +
        "<span>" +
        symbol +
        "</span></li>"
      );
    })
    .join("");
  let subtitle = "";
  if (context === "map") {
    const message = nextBoss
      ? (nextBoss.id === g.region
          ? "Chefe neste andar"
          : "Chefe na fase " + nextBoss.chapter) +
        " · " +
        (nextBoss.id === g.region && g.atRest ? names[bossId(nextBoss)] : "???")
      : "Sem chefes à frente";
    subtitle = "<small>" + message + "</small>";
  }
  return (
    '<div class="journey ' +
    context +
    '"><ol aria-label="Fases da expedição">' +
    nodes +
    "</ol>" +
    subtitle +
    "</div>"
  );
}
