const script = {
  intro: [
    [
      "scene0",
      "Fim do expediente",
      "A chuva engrossa. Nica deixa a porta destrancada mais uma noite.",
    ],
    [
      "scene0",
      "Nica",
      "A senhora podia pelo menos avisar que ia demorar, tia.",
      "nica4",
    ],
    [
      "scene0",
      "Bilhete de Cida",
      "Fui entregar umas verduras na Despensa Municipal. Já volto.",
    ],
    ["scene0", "Nica", "Até o feijão cansou de esperar.", "nica4"],
    [
      "scene1",
      "TRRRR!",
      "A impressora cospe uma comanda. O fio está fora da tomada.",
    ],
    ["scene1", "Comanda", "Uma casquinha de siri. Sem alho."],
    ["scene1", "Correção da cozinha", "Capricha no alho."],
    ["scene1", "Nica", "Ótimo. Vou mandar o alho do lado.", "nica2"],
    [
      "scene1",
      "O elevador de marmitas",
      "Um tomate embrulhado num bilhete. Nica reconhece a letra.",
    ],
    [
      "scene1",
      "Cida, por escrito",
      "Nicota, tô bem. Não consigo sair daqui. Traz a frigideira de cabo curto.",
    ],
    [
      "scene1",
      "No verso",
      "E vê se esse tomate tá bom. O homem já me devolveu uma caixa inteira.",
    ],
    ["scene1", "Nica", "Tá perfeito, tia.", "nica1"],
    [
      "scene2",
      "Antes de descer",
      "Nica prende a frigideira ao cinto. O que mais levar?",
      null,
      "choice",
    ],
    [
      "scene2",
      "Nica",
      "A tia jura que nele a comida fica mais gostosa.",
      "nica0",
      "prato",
    ],
    [
      "scene2",
      "Nica",
      "Do jeito que ela gosta de conversar, vou precisar.",
      "nica4",
      "banco",
    ],
    [
      "scene2",
      "CLANC!",
      "A frigideira bate na parede do elevador. Nica se espreme de lado.",
    ],
    ["scene2", "Nica", "Ainda bem que ela pediu a de cabo curto."],
    ["arena0", "Alhozé", "Foi ela que pediu pra caprichar!", "a0"],
    ["arena0", "Sir Cascudo", "E de mim ela quer a casquinha!", "a1"],
    ["arena0", "Nica", "Peraí, eu nem…", "nica2"],
    ["arena0", "Cida, pelo tubo de pedidos", "Nicota! Vira o pulso!", "nica3"],
  ],
  despensaPre: [
    ["", "Sargento", "Preciso da autorização da responsável.", "rival0"],
    ["", "Nica", "Minha responsável tá do outro lado.", "nica4"],
    ["", "Sargento", "Por isso a grade funciona tão bem.", "rival0"],
  ],
  despensaPost: [
    [
      "fair",
      "Feira da Madrugada",
      "Uma moeda gira sozinha. Nica salta o balcão e abraça a tia.",
      "seller1",
    ],
    ["fair", "Nica", "Achei que nunca mais ia te ver.", "nica1"],
    ["fair", "Cida", "Eu também, meu bem.", "seller0"],
    ["fair", "Nica", "Pega suas coisas. A gente vai embora.", "nica0"],
    ["fair", "Cida", "Quer ver uma coisa irritante?", "seller3"],
    [
      "fair",
      "A porta da feira",
      "Cida entra pela esquerda. Volta pela direita, atrás do balcão. Tenta de costas. Volta de costas.",
    ],
    ["fair", "Cida", "Já tentei até dentro de um saco de batata.", "seller5"],
    ["fair", "Nica", "E a batata?", "nica2"],
    ["fair", "Cida", "Foi embora.", "seller1"],
    [
      "fair",
      "Cida",
      "Aceitei fornecer os legumes do jantar. Quem trabalha aqui só sai quando o Chef toca o sino.",
      "seller3",
    ],
    ["fair", "Nica", "Então eu vou falar com ele.", "nica0"],
    ["fair", "Cida", "Se ele pedir pra você provar o molho, corre.", "seller2"],
  ],
  salPost: [
    ["", "Nica", "O caldo tá uma delícia. Por que voltou?", "nica4"],
    ["", "Dona Salmoura", "Ele achou que faltava sal.", "rival1"],
    ["", "Nica", "E essa outra tigela?", "nica2"],
    ["", "Dona Salmoura", "Ele lembrou que tinha posto sal.", "rival1"],
  ],
  vaporPost: [
    [
      "",
      "Duquesa da Pressão",
      "Se eu desligar as caldeiras, o jantar esfria!",
      "rival3",
    ],
    ["", "Nica", "Já tentou servir enquanto tá quente?", "nica4"],
  ],
  vaporVictory: [
    [
      "",
      "Pelo tubo de vapor",
      "O Chef levanta a mão para tocar o sino. Uma folha de salsa cai torta. Ele recomeça a montagem.",
      "rival11",
    ],
    ["", "Nica", "Ah. Então é isso que a gente tá enfrentando.", "nica2"],
  ],
  geloPost: [
    [
      "",
      "CRASH!",
      "O Patinador bate num armário de gelo. Cai uma marmita com a etiqueta “Almoço do Chef”.",
      "rival4",
    ],
    ["", "Nica", "Quando é que ele almoça?", "nica4"],
    ["", "Patinador", "Depois do serviço.", "rival4"],
    ["", "Nica", "Pela grossura desse gelo… vou levar comigo.", "nica1"],
  ],
  vidroPost: [
    [
      "",
      "Conservatório de Conservas",
      "O Maestro guarda sons em vidros. Um deles se abre.",
      "rival5",
    ],
    [
      "",
      "Chef, na gravação",
      "Minha mãe fazia bolinho de arroz. Eu roubava o mais queimadinho enquanto ela fritava o resto.",
    ],
    ["", "Nica", "Tia, ainda tem farinha aí?", "nica0"],
    ["", "Cida, pelo tubo", "Pra vender ou pra família?", "seller3"],
    ["", "Nica", "Faz diferença?", "nica4"],
    ["", "Cida", "Pra família eu peneiro.", "seller0"],
  ],
  cartorioPost: [
    [
      "",
      "Doutor Carimbo",
      "Só entra quem tiver um pedido em aberto.",
      "rival7",
    ],
    ["", "Nica", "E o almoço do Chef?", "nica4"],
    [
      "",
      "PÁ! PÁ! PÁ!",
      "Nica apresenta a marmita congelada. Os carimbos entram em conflito.",
      "rival7",
    ],
  ],
  cartorioVictory: [
    ["", "Cida", "E você, Nicota? Já comeu?", "seller2"],
    ["", "Nica", "Trouxe até o prato.", "nica0", "prato"],
    ["", "Cida", "Perguntei se comeu.", "seller5", "prato"],
    ["", "Nica", "Ainda nem abri o banquinho.", "nica4", "banco"],
    ["", "Cida", "Foi o que eu pensei.", "seller5", "banco"],
    ["", "Marmita descongelada", "Arroz de ontem. Nica sorri.", "nica5"],
  ],
  fornoPost: [
    [
      "",
      "CROC!",
      "O Cavaleiro perde o elmo. Migalhas de pão caem no prato de Nica.",
      "rival8",
    ],
    ["", "Nica", "Arroz de ontem, farinha de rosca…", "nica4"],
    ["", "Cida", "E o tomate que te mandei?", "seller0"],
    ["", "Nica", "Virou molho.", "nica1"],
    ["", "Cida", "Menos trabalho.", "seller4"],
  ],
  galeriaPost: [
    [
      "",
      "A tentativa",
      "Nica manda um bolinho pela janela. Volta coberto de espuma, legumes e uma flor de rabanete.",
    ],
    ["", "Nica", "Ele nem deu uma mordida.", "nica2"],
    [
      "",
      "Cida",
      "O que passou pela janela, ele acha que é pra terminar.",
      "seller5",
    ],
    ["", "Nica", "Vou entregar na mão dele.", "nica3"],
  ],
  salaoPre: [
    ["", "Mordomo Réchaud", "Mesa em nome de quem?", "rival10"],
    ["", "Nica", "Do cozinheiro.", "nica0"],
    [
      "",
      "Livro de reservas",
      "O mordomo chega à contracapa. Pega um lápis e acrescenta uma linha.",
      "rival10",
    ],
  ],
  salaoPost: [
    ["", "Nica", "Chef, trouxe seu almoço.", "nica0"],
    ["", "Chef Mil-Folhas", "Deixa aí. Eu já vou.", "rival11"],
    ["", "Nica", "Faz tempo que o senhor tá dizendo isso?", "nica4"],
    ["", "Chef Mil-Folhas", "Falta só acertar uma coisinha!", "rival11"],
  ],
  salaoVictory: [
    ["", "Chef Mil-Folhas", "E se eu servir e alguém não gostar?", "rival11"],
    [
      "",
      "Nica",
      "Aí a gente pergunta o que a pessoa quer. Já tentou?",
      "nica4",
    ],
    [
      "",
      "TIN…",
      "Nica apara a concha com a frigideira. O Chef olha para a mão vazia.",
      "nica3",
    ],
  ],
  finale: [
    ["kitchen", "Chef Mil-Folhas", "Cuidado com o dedo.", "rival11", "prato"],
    [
      "kitchen",
      "O prato lascado",
      "O Chef vira a lasca para o próprio lado.",
      "nica0",
      "prato",
    ],
    [
      "kitchen",
      "O banquinho",
      "Nica abre o banquinho. O Chef senta devagar.",
      "nica0",
      "banco",
    ],
    [
      "kitchen",
      "Chef Mil-Folhas",
      "Eu tinha esquecido como era bom fazer isso.",
      "rival11",
      "banco",
    ],
    ["kitchen", "Chef Mil-Folhas", "Tem alho?", "rival11"],
    ["kitchen", "Nica", "Do lado.", "nica5"],
    [
      "kitchen",
      "Croc.",
      "Ele procura o saleiro por hábito. Para. Pega outro bolinho.",
    ],
    ["arena8", "Chef Mil-Folhas", "Tá bom assim.", "rival11"],
    [
      "fair",
      "DIIIIIM!",
      "O sino toca. Cida atravessa a porta. O balcão fica vazio.",
    ],
    ["fair", "Cida", "NICOTA! DEU CERTO!", "seller4"],
    [
      "scene3",
      "Amanhecer",
      "A impressora chia. Nica se levanta. Cida puxa a cadeira da sobrinha de volta.",
    ],
    ["scene3", "Cida", "Primeiro a gente come."],
    ["scene3", "TRRRR…", "Uma casquinha de siri. Alho do lado, por favor."],
  ],
};
let autoRead = false;
function story(id, after) {
  g.seq = id;
  g.after = after;
  g.line = 0;
  if (!script[id]) return storyDone();
  go("story");
}
function storyDone() {
  autoRead = false;
  return {
    elite,
    camp,
    fair: () => {
      g.atRest = false;
      go("shop");
    },
    exit: () => go("exit"),
    training: () => go("training"),
    fry: () => go("fry"),
    end: onward,
  }[g.after]();
}
function chooseMemory(m) {
  g.memory = m;
  advance();
}
function advance(skip = false) {
  if (skip) {
    if (g.seq === "intro" && !g.memory) {
      g.line = script.intro.findIndex((x) => x[4] === "choice");
      return go("story");
    }
    return storyDone();
  }
  let next;
  do {
    next = script[g.seq][++g.line];
  } while (next && next[4] && next[4] !== "choice" && next[4] !== g.memory);
  if (!next) return storyDone();
  go("story");
}
function storyUI() {
  const [sceneId, who, line, portrait, flag] = script[g.seq][g.line],
    choice = flag === "choice";

  return (
    '<div class="fill narrative" style="background-image:url(' +
    asset((sceneId || "arena" + (region().chapter - 1)) + ".webp") +
    ')">' +
    embers() +
    (portrait && !["scene0", "scene2", "scene3"].includes(sceneId)
      ? pic(portrait, "speaker")
      : "") +
    '<section class="words"><h2>' +
    who +
    '</h2><div class="phrase" aria-label="' +
    line.replaceAll('"', "&quot;") +
    '">' +
    line
      .split(/\s+/)
      .map((w) => '<span aria-hidden="true">' + w + "</span>")
      .join(" ") +
    "</div>" +
    row(
      choice
        ? btn("Prato lascado", "chooseMemory('prato')", "gold") +
            btn("Banquinho", "chooseMemory('banco')")
        : btn("Mostrar ›", "finishReading()||advance()", "gold nextLine") +
            btn(autoRead ? "Parar" : "Auto", "toggleAuto()", "autoRead") +
            btn("Histórico", "recap()", "dark") +
            btn("Pular", "advance(true)", "dark"),
    ) +
    "</section></div>"
  );
}
function recap() {
  pop(
    panel(
      "Até aqui",
      '<div class="scroll" style="max-height:56cqh">' +
        script[g.seq]
          .slice(0, g.line + 1)
          .filter((x) => !x[4] || x[4] === g.memory)
          .map((x) => "<p><b>" + x[1] + "</b> — " + x[2] + "</p>")
          .join("") +
        "</div>" +
        btn("Voltar", "closePop()"),
    ),
  );
}
function fryUI() {
  return station(
    "<h1>Bolinho de arroz à milanesa</h1>" +
      pot(["rice3", "rice4", "rice5"]) +
      "<p>Arroz de ontem, farinha de rosca e molho de tomate.</p>" +
      row(
        btn("Fritar", "cook(0,true)", "gold") +
          btn("Preparo automático", "cook(0,true,-1,true)"),
      ),
  );
}
function serve() {
  mini = null;
  g.cooked++;
  go("bolinho");
}
