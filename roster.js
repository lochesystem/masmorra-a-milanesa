// IDs 0–23 are stored in older campaigns. Never reorder them.
const guests = [
  {
    name: "Capitão Pipoca",
    move: "Canhão de milho",
    food: 0,
    hp: -4,
    tip: "Na rajada longa, a última pipoca demora.",
    line: "Passe a manteiga e ninguém estoura!",
    reply: "Com sal ou sem?",
    team: [
      [21, "attack"],
      [22, "guard"],
    ],
  },
  {
    name: "Dona Pudim",
    move: "Ária de caramelo",
    food: 2,
    hp: 4,
    tip: "Acerte duas vezes para abafar a nota aguda.",
    line: "Exijo silêncio durante a minha calda!",
    reply: "Pode cantar. A colher faz a segunda voz.",
    team: [
      [19, "weaken"],
      [20, "attack"],
    ],
  },
  {
    name: "General Brócolis",
    move: "Ordem unida",
    food: 4,
    hp: 8,
    tip: "Cada ajudante em pé acrescenta um disparo à salva.",
    line: "Pelotão, em posição de salada!",
    reply: "Posso temperar ou é segredo militar?",
    team: [
      [23, "attack"],
      [18, "guard"],
    ],
  },
  {
    name: "Barão Baguete",
    move: "Estocada francesa",
    food: 5,
    hp: -6,
    tip: "Após levantar guarda, ele ataca duas vezes em rápida sucessão.",
    line: "En garde! Minha casca é impenetrável!",
    reply: "Já ouviu falar em café com leite?",
    team: [
      [20, "attack"],
      [19, "weaken"],
    ],
  },
  {
    name: "Bruxa Beterraba",
    move: "Praga roxa",
    food: 4,
    hp: 0,
    tip: "Jogue uma carta de defesa para enfraquecer a maldição.",
    line: "Vou te transformar numa sopa!",
    reply: "Se der pra levar, minha tia tá sem jantar.",
    team: [
      [22, "guard"],
      [23, "attack"],
    ],
  },
  {
    name: "Rei Baiacu",
    move: "Espinhos à milanesa",
    food: 1,
    hp: 6,
    tip: "Cada acerto tira pressão do baiacu antes da explosão.",
    line: "Não ouse me chamar de bolinho!",
    reply: "Eu ia dizer majestade. Agora fiquei na dúvida.",
    team: [
      [18, "attack"],
      [21, "weaken"],
    ],
  },
  {
    name: "Madame Macarrona",
    move: "Ninho de garfadas",
    food: 5,
    hp: -2,
    tip: "Abaixo de meia vida, o garfo ganha uma quarta ponta.",
    line: "Meu cabelo levou oito minutos pra ficar al dente!",
    reply: "E esse nó aí? Foi de propósito?",
    team: [
      [19, "attack"],
      [22, "weaken"],
    ],
  },
  {
    name: "Lorde Sorvete",
    move: "Nevasca de casquinha",
    food: 2,
    hp: 2,
    tip: "Derrube os ajudantes para diminuir a força da nevasca.",
    line: "Comigo ninguém passa do ponto de congelamento.",
    reply: "Vou chamar a tia. Ela é ótima em quebrar o gelo.",
    team: [
      [20, "guard"],
      [23, "attack"],
    ],
  },
  {
    name: "Coronel Abacaxi",
    move: "Soco tropical",
    food: 0,
    hp: 5,
    tip: "Três acertos enfraquecem o soco carregado.",
    line: "No meu ringue, quem cai vira suco!",
    reply: "Então já deixa dois copos na mesa.",
    team: [
      [21, "attack"],
      [18, "weaken"],
    ],
  },
];
const roster = [9, 13, 17, ...guests.map((_, i) => i + 24)];
const bossTips = {
  9: "Acerte três vezes ou apare a sequência para aliviar a pressão.",
  13: "A primeira carta de ataque desfaz a guarda do Doutor.",
  17: "Quando ele preparar o golpe pesado, acerte três vezes para reduzir o dano.",
};
const bossId = (r = region()) => g.lineup?.[r.id] ?? r.boss + 6;
function drawBosses(route, seed) {
  const key = "milanesa.bossCycle.1";
  const random = rng(seed ^ 0x6b847a5);
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {}
  const valid = (a) =>
    Array.isArray(a) &&
    a.every((id) => roster.includes(id)) &&
    new Set(a).size === a.length;
  let bag =
    valid(saved?.bag) && saved.bag.length % 3 === 0 ? saved.bag.slice() : [];
  const prior = valid(saved?.last) ? saved.last : [];
  const result = {};
  for (const place of route.map(regionById).filter((r) => r.boss != null)) {
    if (!bag.length) bag = roster.slice();
    const choices = bag.filter(
      (id) => !prior.includes(id) && !Object.values(result).includes(id),
    );
    const pool = choices.length ? choices : bag;
    const id = pool[Math.floor(random() * pool.length)];
    result[place.id] = id;
    bag.splice(bag.indexOf(id), 1);
  }
  localStorage.setItem(
    key,
    JSON.stringify({ bag, last: Object.values(result) }),
  );
  return result;
}
function bossHealth(id, chapter) {
  const tier = Math.min(2, Math.floor((chapter - 1) / 3));
  return [96, 132, 174][tier] + (guests[id - 24]?.hp || 0);
}
function guestPattern(e, a, guard) {
  const r = (g.turn - 1) % 3,
    low = e.hp <= e.max / 2;
  const helpers = g.en.filter((x) => x.job && x.hp > 0).length;
  switch (e.id) {
    case 24:
      return r === 0
        ? a(5, 990, 1630)
        : r === 1
          ? a(3, 950, 1430, 1920, 2940)
          : a(10, 1400);
    case 25:
      return r === 1
        ? guard(e.hits >= 2 ? 5 : 13)
        : r === 0
          ? a(5, 1150, 2120)
          : a(11, 1520);
    case 26:
      return r === 1
        ? guard(-7)
        : a(5, ...[1120, 1770, 2490].slice(0, 1 + helpers));
    case 27:
      return r === 0
        ? guard(-7)
        : r === 1
          ? a(7, 1080, 1530)
          : a(4, 1000, 1880, 2390);
    case 28:
      return r === 2
        ? guard(g.defenses ? 5 : 14)
        : r === 1
          ? a(6, 970, 2170)
          : a(9, 1350);
    case 29:
      return r === 1
        ? guard(Math.max(4, 15 - e.hits * 4))
        : r === 2
          ? guard(-8)
          : a(4, 970, 1690, 2290);
    case 30:
      return r === 1
        ? a(10, 1210)
        : a(3, ...[970, 1480, 2100, 2680].slice(0, low ? 4 : 3));
    case 31:
      return r === 2
        ? guard(4 + 5 * helpers)
        : r === 0
          ? a(5, 1110, 2020)
          : a(9, 1660);
    case 32:
      return r === 0
        ? a(5, 1040, 1570)
        : r === 1
          ? a(e.hits >= 3 ? 5 : 16, 1780)
          : a(4, 940, 1730, 2260);
  }
}
// Story characters keep their plot roles. A guest steps in before the fight.
function registerGuests() {
  for (const [i, v] of guests.entries()) {
    const id = 24 + i;
    brigades[id] = v.team.map(([art, role]) => [
      art,
      12,
      role,
      { attack: 5, weaken: 2, guard: 6 }[role],
    ]);
    voices[v.name] = [
      [i, (i + 3) % 9],
      [1.18, 0.98, 0.78, 1.06, 0.89, 0.74, 1.22, 0.82, 0.7][i],
      0.92 + (i % 4) * 0.06,
      3900 + i * 275,
    ];
  }
  for (const r of regions.filter((x) => x.boss != null)) {
    for (const id of roster) {
      if (id === r.boss + 6) continue;
      const visitor = guests[id - 24];
      const tag = r.id + "Post" + id;
      const lines =
        id === 9
          ? [
              "Cadê a licença pra abrir essa panela?",
              "Tá debaixo da tampa. Quer conferir?",
            ]
          : id === 13
            ? [
                "Preciso de duas vias da sua receita.",
                "Pode ser uma doce e uma salgada?",
              ]
            : id === 17
              ? [
                  "Só um instante. Essa salsa saiu do lugar.",
                  "O senhor vai arrumar a salsa ou vai almoçar?",
                ]
              : [visitor.line, visitor.reply];
      script[tag] = [
        ...script[r.id + "Post"],
        ["", names[id], lines[0], sprite(id)],
        ["", "Nica", lines[1], "nica4"],
      ];
    }
  }
  script.salaoGuestVictory = [
    ["", "Nica", "Pronto, Chef. Acabaram as desculpas. Pode sentar.", "nica0"],
    ...script.salaoVictory.slice(0, 2),
  ];
}
