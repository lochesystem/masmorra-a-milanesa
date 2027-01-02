const script = {
  intro: [
    ["scene0", "Depois de fechar", "Nica já esquentou o feijão três vezes. Tia Cida saiu cedo pra entregar verduras e ainda não voltou."],
    ["scene0", "TRRRR!", "A impressora solta uma comanda. Nica olha pra tomada. O fio continua na mão dela."],
    ["scene0", "Comanda", "Uma casquinha de siri. Sem alho. Correção da cozinha: capricha no alho."],
    ["scene0", "Nica", "Vou mandar o alho do lado. Ué… tem coisa escrita atrás."],
    ["scene0", "Bilhete da tia Cida", "Nicota, tô presa na Feira da Madrugada. Desce pelo elevador de marmitas e vem me buscar."],
    ["scene0", "Bilhete da tia Cida", "Traz a frigideira de cabo curto. Se o jantar vier pra cima de você, rebate. Beijo, tia."],
    ["scene0", "Nica", "Se o jantar… o quê?"],
    ["scene0", "Antes de descer", "Nica pega a frigideira. Cabe mais uma coisa no elevador. O que levar pra tia?", null, "choice"],
    ["scene0", "Nica", "O prato lascado. A tia diz que até sobra de ontem fica boa nele.", null, "prato"],
    ["scene0", "Nica", "O banquinho da cozinha. A tia deve estar de pé desde cedo.", null, "banco"],
    ["scene2", "Despensa Municipal", "O elevador para. Uma placa aponta pra Feira da Madrugada. Alguém acaba de trancar a grade."],
    ["arena0", "Alhozé", "Quem foi que pediu sem alho?", "a0"],
    ["arena0", "Sir Cascudo", "E quem quer arrancar a minha casquinha?", "a1"],
    ["arena0", "Nica", "Ah. Esse jantar.", "nica2"],
    ["arena0", "Cida, pelo tubo de pedidos", "Nicota! Vira o pulso!", "seller3"],
  ],
  despensaPre: [
    ["", "Nica", "Abre a grade, seu Sargento. Vim buscar a minha tia.", "nica4"],
    ["", "Sargento", "Só com autorização da responsável.", "rival0"],
    ["", "Nica", "A responsável tá trancada aí dentro!", "nica2"],
    ["", "Sargento", "Por isso a grade funciona tão bem.", "rival0"],
  ],
  despensaPost: [
    ["fair", "Feira da Madrugada", "Nica pula o balcão. Por um bom tempo, as duas ficam ali, abraçadas.", "seller1"],
    ["fair", "Nica", "Vamos pra casa, tia. Eu deixei a mesa posta.", "nica1"],
    ["fair", "A porta da feira", "Cida atravessa a porta e reaparece atrás do balcão. Tenta de costas. Volta de costas."],
    ["fair", "Cida", "Já tentei até dentro de um saco de batata.", "seller5"],
    ["fair", "Nica", "E a batata?", "nica2"],
    ["fair", "Cida", "Foi embora.", "seller1"],
    ["fair", "Cida", "Quem trabalha no jantar fica preso até o Chef Mil-Folhas tocar o sino. Até quem só entregou verdura.", "seller3"],
    ["fair", "Nica", "Então eu vou até o Salão fazer esse homem encerrar o jantar.", "nica0"],
    ["fair", "Cida", "Segue os canos até as caldeiras. E olha nos desvios, tem fogão por lá.", "seller0"],
    ["fair", "Cida", "Junta dois ingredientes das lutas e faz um prato pra viagem. De barriga vazia você não chega ao Salão.", "seller2"],
  ],
  salPost: [
    ["", "Dona Salmoura", "O Chef devolveu o caldo. Faltava sal.", "rival1"],
    ["", "Nica", "E essa outra panela?", "nica2"],
    ["", "Dona Salmoura", "Ele lembrou que já tinha salgado. A gente refaz tudo até ele dar o jantar por pronto.", "rival1"],
    ["", "Nica", "Tia, tô chegando nas caldeiras. Vou descobrir o que falta nesse jantar.", "nica4"],
  ],
  vaporPost: [
    ["", "Capitão Chaleira", "Pelo visor da caldeira dá pra ver a mesa do Chef. Mas tem gente de guarda.", "rival2"],
  ],
  vaporVictory: [
    ["", "Pelo visor", "Mil-Folhas estica a mão pro sino. Uma folha de salsa escorrega. Ele manda recolher todos os pratos."],
    ["", "Nica", "Por causa de uma folhinha? Desse jeito a gente vai morar aqui.", "nica2"],
    ["", "Cida, pelo tubo", "E ele ainda tá em jejum. A marmita dele voltou pros Frios de novo.", "seller3"],
    ["", "Nica", "Vou buscar. Quero ver se ele devolve a própria comida.", "nica4"],
  ],
  geloPost: [
    ["", "Câmara dos Frios", "O Patinador esbarra num armário. Uma marmita desliza pelo gelo até os pés de Nica.", "rival4"],
    ["", "Na tampa", "Almoço do Chef. Devolver fechada ao Cartório do Quilo."],
    ["", "Nica", "Tem um recado amarrado aqui. Dentro de um vidro?", "nica2"],
    ["", "Cida, pelo tubo", "Leva pro Maestro no Conservatório. Ele guarda até soluço em conserva.", "seller0"],
  ],
  vidroPost: [
    ["", "Maestro Picles", "Chega o ouvido pertinho. Essa é das antigas.", "rival5"],
    ["", "Chef, na gravação", "Minha mãe fazia bolinho com o arroz de ontem. Eu roubava o mais queimadinho enquanto ela fritava o resto."],
    ["", "Nica", "Tia, e se eu fizer esses bolinhos pra ele? Uma comida que ele já gosta do jeito que sai da panela.", "nica0"],
    ["", "Cida, pelo tubo", "Então vai lá no Cartório liberar essa marmita. Vamos ver o que tem dentro.", "seller1"],
  ],
  cartorioPost: [
    ["", "Fiscal Balança", "A marmita tá liberada. Agora, pra abrir a tampa, é com a chefia do turno.", "rival6"],
  ],
  cartorioVictory: [
    ["", "Dentro da marmita", "Arroz de ontem. A colher ainda está embrulhada no guardanapo."],
    ["", "Nica", "Já temos o arroz. Vou atrás de farinha de rosca nos Fornos.", "nica0"],
    ["", "Cida, pelo tubo", "Deixa o molho comigo. E guarda esse arroz separado da sua comida de viagem.", "seller3"],
  ],
  fornoPost: [
    ["", "Cavaleiro Crostão", "Pão dormido? A ordem é jogar fora tudo que sobrou de ontem.", "rival8"],
    ["", "Nica", "Na nossa cozinha isso aqui se chama farinha de rosca.", "nica4"],
    ["", "Nos Fornos", "Nica rala o pão. Pelo tubo chega um potinho de molho da tia, ainda quente."],
    ["", "Nica", "Vou fritar um de prova e mandar pela Galeria. O resto eu guardo pro Salão.", "nica0"],
  ],
  galeriaPost: [
    ["", "Madame Campânula", "Devolução do Salão. O Chef pediu que todos os bolinhos fossem do mesmo tamanho.", "rival9"],
    ["", "Nica", "Mas eu só mandei um.", "nica2"],
    ["", "Na bandeja", "O bolinho voltou inteiro. Em volta dele, doze folhinhas de salsa em círculo."],
    ["", "Nica", "Ele nem provou, tia. Vou servir na mão dele.", "nica4"],
  ],
  salaoPre: [
    ["", "Mordomo Réchaud", "A cozinha está fechada para visitas.", "rival10"],
    ["", "Nica", "Então avisa que chegou o almoço.", "nica4"],
  ],
  salaoPost: [
    ["", "Nica", "Chef, minha tia tá presa na feira. Toca o sino e vem comer.", "nica0"],
    ["", "Chef Mil-Folhas", "Já vou. Só falta acertar uma coisinha.", "rival11"],
    ["", "No Salão", "A concha treme na mão dele. Atrás de cada porta, alguém espera."],
    ["", "Chef Mil-Folhas", "Se eu tocar o sino, acabou. E se alguém não gostar?", "rival11"],
    ["", "Nica", "Lá em casa, se falta sal, a gente passa o saleiro. Senta um pouquinho.", "nica1"],
    ["", "Chef Mil-Folhas", "Só mais uma vez! Todo mundo de volta pra cozinha!", "rival11"],
  ],
  salaoVictory: [
    ["", "CLANG!", "A concha cai no chão. Pela primeira vez na noite, o Chef ouve a própria barriga roncar."],
    ["", "Chef Mil-Folhas", "Eu acho que pulei o almoço.", "rival11"],
    ["", "Nica", "Eu guardei o seu. Hoje quem cozinha sou eu.", "nica0"],
  ],
  finale: [
    ["kitchen", "Nica", "Cuidado com a lasquinha. É o prato preferido da minha tia.", "nica1", "prato"],
    ["kitchen", "À mesa", "Mil-Folhas vira a lasca pro lado dele e deixa espaço pra Nica.", null, "prato"],
    ["kitchen", "Nica", "Pode sentar. Minha tia me ensinou a descascar batata nesse banquinho.", "nica1", "banco"],
    ["kitchen", "À mesa", "Mil-Folhas se senta. Os joelhos ficam quase na altura das orelhas.", null, "banco"],
    ["kitchen", "Chef Mil-Folhas", "Esse aqui queimou na pontinha. Posso ficar com ele?", "rival11"],
    ["kitchen", "Nica", "Separei de propósito.", "nica0"],
    ["kitchen", "Croc.", "Ele estende a mão pro saleiro. Para no meio do caminho e pega outro bolinho."],
    ["arena8", "Chef Mil-Folhas", "Tá bom assim.", "rival11"],
    ["fair", "DIIIIIM!", "Mil-Folhas toca o sino. A equipe larga os aventais. Cida atravessa a porta e olha pra trás. O balcão ficou vazio."],
    ["fair", "Cida", "NICOTA! DEU CERTO!", "seller4"],
    ["scene3", "De volta ao restaurante", "O feijão esquenta pela quarta vez. A impressora chia. Cida puxa a cadeira da sobrinha pra perto."],
    ["scene3", "Cida", "Primeiro a gente come."],
    ["scene3", "TRRRR…", "Uma casquinha de siri. Alho do lado, por favor."],
  ],
};

// Notes follow story milestones, including skipped scenes and returns to the map.
const journal = [
  "A tia pediu ajuda. Ache a chave de cobre e passe pela grade até a Feira da Madrugada.",
  "A tia só sai quando Mil-Folhas tocar o sino. Abra o dreno e siga os canos até as caldeiras.",
  "Abra as válvulas e passe pela guarda pra descobrir por que o Chef não encerra o jantar.",
  "O Chef devolve até a própria comida. Ligue os aquecedores e procure a marmita dele.",
  "A marmita veio com um recado em conserva. Toque os sinos pra chegar ao Maestro.",
  "O Chef adorava os bolinhos da mãe. Consiga os carimbos pra abrir a marmita.",
  "Arroz reservado. Atravesse a ponte e procure pão pra fazer farinha de rosca.",
  "Arroz, farinha e molho reservados. Alinhe os espelhos pra mandar um bolinho de prova.",
  "O bolinho voltou inteiro. Consiga o passe e sirva o Chef em pessoa pra libertar a tia.",
  "Frite os bolinhos e sirva o Chef. Só ele pode tocar o sino e libertar a tia.",
];
function missionNote() {
  if (lesson || g.order || !g.region) return "";
  const r = region();
  const passed = r.boss == null ? g.cleared : g.bossBeaten;
  const note = g.cleared && !passed
    ? "Vença " + names[bossId(r)] + " para " + ({
        vapor: "olhar pelo visor da caldeira.",
        cartorio: "abrir a marmita do Chef.",
        salao: "fazer o Chef parar e provar seu bolinho.",
      })[r.id]
    : r.chapter===1 && !passed
      ? g.keys ? "Leve a chave de cobre até a grade da feira." :
        g.discovered?.[g.map.end] ? journal[0] : "Encontre a tia Cida na Feira da Madrugada."
      : journal[r.chapter - 1 + Number(passed)];
  return note ? "<p><b>Trazer a tia Cida pra casa</b><br>" + note + "</p>" : "";
}
let autoRead = false;
function story(id, after) {
  g.seq = id;
  g.after = after;
  g.line = id === "finale" ? Math.max(0, script.finale.findIndex(row => row[4] === g.memory)) : 0;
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
    (who === "Bilhete da tia Cida" ? '<section class="words letter"><h2>' : '<section class="words"><h2>') +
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
