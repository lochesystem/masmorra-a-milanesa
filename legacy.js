// Saved separately so that restoring a floor never rolls back spent points.
const legacyKey = "milanesa.legacy.1", portalKey = "milanesa.portal.1";
function legacy() {
  return JSON.parse(localStorage[legacyKey] || '{"points":0,"skills":[]}');
}
const branches = [
  ["Defesa", ["Avental", "+2 de guarda no primeiro turno"], ["Remendo", "Recupere 2 PV a cada vitória"]],
  ["Cozinha", ["Farnel", "+1 ingrediente por andar"], ["Bons temperos", "+1 uso por fogão"]],
  ["Estratégia", ["Gorjeta", "+2 moedas por vitória"], ["Mise en place", "+1 carta no primeiro turno"]]
];
function talent(i) {
  return !lesson && !g.order && g.talents?.includes(i);
}
function applyTalents() {
  if (lesson || g.order) return;
  g.talents = legacy().skills;
  if (talent(2) && !g.packed) {
    g.bag.push((g.worldSeed + region().chapter) % 6);
    g.packed = true;
  }
}
function recordLoss() {
  if (lesson || g.order) return;
  const data = legacy(), id = g.worldSeed + "/" + g.region;
  // Replaying a snapshot must not pay for the same defeat repeatedly.
  const paid = data.paid || [];
  g.earned = !paid.includes(id) && data.points + data.skills.reduce((n,i)=>n+1+i%2,0)<9;
  if (g.earned) {
    data.points++;
    data.paid = [...paid, id];
    localStorage[legacyKey] = JSON.stringify(data);
  }
  const floor = JSON.parse(localStorage[key+"floor"] || "null");
  if (floor && floor.region === g.region && floor.worldSeed === g.worldSeed &&
      region().chapter > 1 && !floor.order) localStorage[portalKey] = JSON.stringify(floor);
}
function skillTree() {
  const data = legacy();
  pop(panel("Caderno da Cida · " + data.points + " pt",
    "<small>Uma derrota por fase em cada expedição rende 1 ponto. Os talentos valem ao reiniciar a fase ou começar outra.</small>" +
    '<div class="talents">' + branches.map(([name,...nodes], b) =>
      '<div><b>'+name+'</b>'+nodes.map(([label,desc],j)=>{
        const i=b*2+j, owned=data.skills.includes(i), locked=j && !data.skills.includes(i-1);
        return (j ? "<span>↓</span>" : "") + btn(label + '<small>'+desc+'</small>' +
          (owned ? "✓ Aprendido" : locked ? "Requer "+nodes[0][0] : (j+1)+" pt"),
          "learnTalent("+i+")",owned?"known":"dark",owned||locked||data.points<=j);
      }).join("")+'</div>').join("")+'</div>'+btn("Voltar","closePop()")));
}
function learnTalent(i) {
  const data = legacy(), cost = 1+i%2;
  if (!Number.isInteger(i)||i<0||i>=6||data.skills.includes(i)||data.points<cost||
    (i%2 && !data.skills.includes(i-1))) return;
  data.points-=cost;
  data.skills.push(i);
  localStorage[legacyKey]=JSON.stringify(data);
  skillTree();
  if (controls().length) focusAt(controls().length-1);
}
function portalButton() {
  const floor=JSON.parse(localStorage[portalKey] || "null");
  return floor ? btn("Portal · Fase "+regionById(floor.region).chapter,"showPortal()","returnPortal") : "";
}
function showPortal() {
  const floor=JSON.parse(localStorage[portalKey] || "null");
  if (!floor) return;
  pop(panel("Portal da Cida",'<div class="portalRing"></div><h2>'+regionById(floor.region).title+
    "</h2><p>Volte ao início da fase com o mesmo mapa, baralho e inventário de entrada.<br>Isso substitui a expedição atual.</p>"+
    row(btn("Voltar","closePop()","dark")+btn("Atravessar","usePortal()","gold"))));
}
function usePortal() {
  const floor=localStorage[portalKey];
  if (!floor) return;
  closePop();
  key=campaignKey;
  localStorage[key+"floor"]=floor;
  localStorage.removeItem(key+"rest");
  moving=null;
  retry("floor");
}
