// Regular enemies share ingredient families with the original pantry.
const pantry = [
  ["Coco César", 36, 1, "Escudada"],
  ["Dom Cebolino", 32, 0, "Estocada de chorar"],
  ["Jerimuniz", 38, 3, "Vapor na cara"],
  ["Malaguetão", 31, 4, "Bafo ardido"],
  ["Gorgonzaldo", 30, 2, "Raio de fondue"],
  ["Alcachop", 33, 4, "Folha navalha"],
];
function squad(c, key = pos()) {
  const n = region().chapter - 1;
  // The first fighter is also the figure seen down the corridor.
  const pairs = {
    A: [
      [18, 0],
      [19, 1],
      [20, 2],
      [22, 0],
      [23, 3],
      [19, 4],
      [21, 1],
      [23, 18],
      [20, 22],
    ],
    D: [
      [19, 2],
      [18, 4],
      [21, 0],
      [23, 2],
      [22, 1],
      [20, 3],
      [18, 19],
      [22, 21],
      [23, 21],
    ],
    C: [
      [3, 4],
      [3, 0],
      [19, 3],
      [18, 3],
      [21, 2],
      [23, 0],
      [20, 4],
      [19, 22],
      [18, 21],
    ],
  };
  const team = pairs[c][n % 9];
  // Change the partner in the second room of each kind, stable across saves.
  const map = g.map.rows.join("");
  if (map[key] === c && map.indexOf(c) < key) {
    const choices = [0, 1, 2, 3, 4].filter((id) => !team.includes(id));
    return [team[0], choices[key % choices.length]];
  }
  return team;
}
function defenseHint(e) {
  if (e.job) return "";
  switch (e.id) {
    case 18:
      return e.shell ? "Escudo " + e.shell + " · Pancada quebra" : "Sem escudo";
    case 19:
      return e.shell
        ? e.shell +
            (e.shell === 1 ? " camada" : " camadas") +
            " · use Espetinho"
        : "Sem camadas";
    case 20:
      return e.shell ? "Armadura −3 · Pancada quebra" : "Armadura quebrada";
    case 21:
      return e.hits ? "Fogo apagado" : "Acerte para reduzir o fogo";
    case 22:
      return g.en.length > 1 && g.turn % 2
        ? "Dá escudo ao aliado"
        : "Dispara fondue";
    case 23:
      return e.hits ? "Sem desvio" : "Desvia 1 golpe · use Espetinho";
    case 1:
      return e.shield
        ? "Pancada quebra a guarda"
        : "Levanta guarda em turnos pares";
    default:
      return "";
  }
}
// Preview and resolution use the same pure calculation.
function strikePlan(e, i) {
  const raw = damage(i),
    count = cards[i][4] || 1,
    heavy = i === 1 || i === 10;
  let shell = e.shell || 0,
    shield = e.id === 13 ? 0 : e.shield,
    loss = raw;
  if (raw > 0) {
    if (heavy && (e.id === 18 || e.id === 20)) shell = 0;
    if (heavy && e.id === 1) shield = 0;
    if (e.id === 18) {
      const stopped = Math.min(shell, loss);
      shell -= stopped;
      loss -= stopped;
    }
    if (e.id === 19) {
      const layers = Math.min(count, shell);
      shell -= layers;
      loss = Math.max(0, loss - 2 * layers);
    }
    if (e.id === 20 && shell) loss = Math.max(0, loss - 3);
    if (!e.job && e.id === 23 && !e.hits) loss -= Math.ceil(loss / count);
  }
  const blocked = Math.min(shield, loss);
  return { shell, shield: shield - blocked, loss: loss - blocked, raw };
}
