/* ==========================================================
   career.js — Carreira do jogador no Rumo à Ascensão:
   atributos + treino, fama, contrato, prêmios, Roster Wire e entrevistas
   ========================================================== */

/* ---------- Atributos e overall ---------- */
const ASC_ATTRS = ["mira","gamesense","utilidade","comunicacao","clutch","consistencia"];
const ASC_ATTR_NAMES = {
  mira:["Mira","Aim","Puntería"], gamesense:["Game Sense","Game Sense","Game Sense"],
  utilidade:["Utilidade","Utility","Utilidad"], comunicacao:["Comunicação","Comms","Comunicación"],
  clutch:["Clutch","Clutch","Clutch"], consistencia:["Consistência","Consistency","Consistencia"],
};
function ascAttrName(a){ const n = ASC_ATTR_NAMES[a]||[a,a,a]; return L3(n[0],n[1],n[2]); }
// Quanto cada atributo pesa no overall de cada função.
const ASC_ROLE_WEIGHTS = {
  duelist:   {mira:3,   gamesense:1.5, utilidade:0.5, comunicacao:0.5, clutch:1.5, consistencia:1},
  sentinel:  {mira:2,   gamesense:2,   utilidade:1,   comunicacao:1,   clutch:1.5, consistencia:1.5},
  controller:{mira:1.5, gamesense:2,   utilidade:2,   comunicacao:1.5, clutch:1,   consistencia:1},
  initiator: {mira:1.5, gamesense:2,   utilidade:2.5, comunicacao:1.5, clutch:1,   consistencia:1},
  flex:      {mira:2,   gamesense:2,   utilidade:1.5, comunicacao:1,   clutch:1,   consistencia:1.5},
};
// Qualidade escolhida na criação -> atributos que ela reforça.
const ASC_QUALITY_ATTRS = {
  mm:["mira","consistencia"], entry:["mira","gamesense"], operator:["mira","consistencia"],
  clutch:["clutch","gamesense"], igl:["comunicacao","gamesense"], lurker:["gamesense","clutch"], utility:["utilidade","comunicacao"],
};
const ASC_ATTR_BASE = 67;
const ASC_START_FAME = 5;
function ascensaoStartingAttributes(c){
  const a = {}; ASC_ATTRS.forEach(k=>a[k]=ASC_ATTR_BASE);
  (c.qualidades||[]).forEach(q=>(ASC_QUALITY_ATTRS[q]||[]).forEach(k=>{ a[k] += 5; }));
  (c.funcoesSecundarias||[]).forEach(()=>{ a.gamesense += 1; });
  return a;
}
function ascensaoAttrOverall(c){
  const w = ASC_ROLE_WEIGHTS[c.funcaoAtual||c.funcao] || ASC_ROLE_WEIGHTS.flex;
  let s=0, t=0;
  ASC_ATTRS.forEach(k=>{ s += (c.atributos[k]||60)*w[k]; t += w[k]; });
  let ovr = s/t;
  const q = c.quimica===undefined ? 50 : c.quimica;
  if(q>=75) ovr += 1; else if(q<=25) ovr -= 1;
  return Math.max(55, Math.min(99, Math.round(ovr)));
}
// Carreiras salvas antes dessa versão: os atributos começam todos iguais ao overall antigo,
// então ninguém perde força ao continuar.
function ascensaoEnsureCareerFields(c){
  if(!c) return c;
  // o save vem do localStorage e pode ter sido mexido: o nome só pode ser texto
  if(c.nome!==undefined) c.nome = sanitizeUserText(c.nome, 20);
  if(c.noticias) c.noticias.forEach(n=>{ n.texto = String(n.texto||"").replace(/[<>]/g,""); });
  if(!c.atributos){
    const legacy = ascensaoLegacyOverall(c);
    c.atributos = {}; ASC_ATTRS.forEach(k=>c.atributos[k]=legacy);
    c.fama = c.fama!==undefined ? c.fama : Math.min(60, 10 + (c.historico||[]).reduce((n,h)=>n+ascensaoWorldTitleCount(h)*8+ascensaoRegionalTitleCount(h)*3,0));
  }
  if(c.fama===undefined) c.fama = ASC_START_FAME;
  if(c.quimica===undefined) c.quimica = 50;
  if(!c.treinoFoco) c.treinoFoco = ascensaoDefaultFocus(c);
  if(!c.treinoPontos) c.treinoPontos = 0;
  if(!c.contrato) c.contrato = {fim: c.temporada+1, salario: ascensaoSalary(c.time, c)};
  if(!c.ganhos) c.ganhos = 0;
  if(!c.noticias) c.noticias = [];
  if(!c.premios) c.premios = {jogadorDoAno:0, selecao:0};
  if(!c.temporadaStats) c.temporadaStats = {k:0,d:0,a:0,series:0,mvps:0};
  if(!c.timesDefendidos) c.timesDefendidos = c.time ? [c.time] : [];
  if(!c.maxOverall) c.maxOverall = ascensaoAttrOverall(c);
  if(!c.maxFama) c.maxFama = c.fama;
  return c;
}
function ascensaoDefaultFocus(c){
  const w = ASC_ROLE_WEIGHTS[c.funcao] || ASC_ROLE_WEIGHTS.flex;
  return ASC_ATTRS.slice().sort((a,b)=>w[b]-w[a])[0];
}
// Cada ponto de treino rende menos quanto mais alto o atributo já está.
function ascensaoTrainGain(v){ return v<78 ? 1.3 : v<86 ? 0.8 : v<92 ? 0.45 : 0.2; }
// Experiência de jogo: cada série jogada sobe um pouco todos os atributos.
function ascensaoApplyExperience(series){
  const c = state.carreira;
  if(!c || !c.atributos || !series) return;
  ASC_ATTRS.forEach(k=>{ c.atributos[k] = Math.min(99, c.atributos[k] + series*0.14*ascensaoTrainGain(c.atributos[k])); });
}
function ascensaoApplyTraining(){
  const c = state.carreira;
  if(!c || !c.atributos || !c.treinoPontos) return null;
  let foco = c.treinoFoco || ascensaoDefaultFocus(c);
  if(c.atributos[foco]>=99){
    // atributo no máximo: o treino vai pro atributo mais importante da função que ainda pode subir
    const w = ASC_ROLE_WEIGHTS[c.funcaoAtual||c.funcao] || ASC_ROLE_WEIGHTS.flex;
    const alt = ASC_ATTRS.filter(k=>c.atributos[k]<99).sort((a,b)=>w[b]-w[a])[0];
    if(alt){ foco = alt; c.treinoFoco = alt; }
  }
  const antes = c.atributos[foco];
  for(let i=0;i<c.treinoPontos;i++) c.atributos[foco] = Math.min(99, c.atributos[foco] + ascensaoTrainGain(c.atributos[foco]));
  const ganho = {attr:foco, de:Math.round(antes), para:Math.round(c.atributos[foco]), pontos:c.treinoPontos};
  c.treinoPontos = 0;
  c.maxOverall = Math.max(c.maxOverall||0, ascensaoAttrOverall(c));
  return ganho;
}

/* ---------- Fama ---------- */
function ascensaoAddFame(d){
  const c = state.carreira;
  c.fama = Math.max(0, Math.min(100, Math.round(((c.fama||0) + d)*10)/10));
  c.maxFama = Math.max(c.maxFama||0, c.fama);
}
function ascensaoFameTier(f){
  if(f>=75) return L3("Estrela mundial","World star","Estrella mundial");
  if(f>=50) return L3("Nome conhecido no VCT","Known VCT name","Nombre conocido en el VCT");
  if(f>=25) return L3("Promessa em alta","Rising prospect","Promesa en alza");
  return L3("Desconhecido","Unknown","Desconocido");
}
const ASC_FAME_TABLE = {
  qualifier:{champion:3, runnerup:2, playoffs:0, groups:-1},
  regional:{champion:6, runnerup:3, playoffs:1, groups:-1},
  masters:{champion:12, runnerup:7, playoffs:3, groups:1},
  ewc:{champion:12, runnerup:7, playoffs:3, groups:1},
  mundial:{champion:18, runnerup:10, playoffs:5, groups:2},
  worldcup:{champion:15, runnerup:8, playoffs:4, groups:1},
};

/* ---------- Contrato e salário ---------- */
// Salário anual em milhares de dólares.
function ascensaoSalary(org, c, ovr){
  ovr = ovr || (c.atributos ? ascensaoAttrOverall(c) : 75);
  const base = org && orgIsPartner(org) ? 60 : 12;
  return Math.max(8, Math.round(base * (1 + Math.max(0,ovr-70)/10) * (1 + (c.fama||0)/50)));
}
function ascensaoMoney(k){
  return k>=1000 ? "US$ "+(k/1000).toFixed(1).replace(".",",")+" mi" : "US$ "+k+" mil";
}
function ascensaoYear(temp){ return 2026 + temp; }
function ascensaoNewContract(org, minDur, maxDur){
  const c = state.carreira;
  const dur = minDur + Math.floor(Math.random()*(maxDur-minDur+1));
  return {fim: c.temporada + dur - 1, salario: ascensaoSalary(org, c), duracao: dur};
}
function ascensaoContractActive(c){ return c.contrato && c.contrato.fim >= c.temporada; }

/* ---------- Roster Wire (notícias) ---------- */
function ascensaoNews(texto, tipo){
  const c = state.carreira;
  if(!c) return;
  if(!c.noticias) c.noticias = [];
  const item = {temporada:c.temporada, ano:ascensaoYear(c.temporada), texto, tipo:tipo||"info"};
  c.noticias.unshift(item);
  if(c.noticias.length>80) c.noticias.length = 80;
  if(!c.noticiasEtapa) c.noticiasEtapa = [];
  c.noticiasEtapa.push(item);
}
// Movimentações de mercado dos parceiros de um território (compara o elenco antigo com o novo).
function ascensaoNewsMarket(regiao, transferencias, max){
  const c = state.carreira;
  if(!c || !c.orgRostersSnapshot) return;
  let n = 0;
  for(const org of shuffle((TEAM_REGIONS[regiao]||[]).slice())){
    if(n>=max) break;
    const antes = new Set(((c.orgRostersSnapshot[org]||{}).players||[]).filter(Boolean).map(x=>x.toLowerCase()));
    const novos = (transferencias[org]||[]).filter(x=>x && !antes.has(x.toLowerCase()));
    if(org===c.time) continue;
    novos.slice(0,1).forEach(p=>{
      ascensaoNews(L3(`${p} → ${org}`, `${p} → ${org}`, `${p} → ${org}`), "mercado");
      n++;
    });
  }
}

/* ---------- Desempenho na etapa (chamado em todo fim de etapa) ---------- */
function ascensaoPhaseFameKey(phase){
  if(["qualifier","qualifierLC","qualifierLF","qualifierSP","ewcQualifier","encQualifier"].includes(phase)) return "qualifier";
  return phase || "regional";
}
function ascensaoPlacementType(endInfo){
  if(!endInfo) return "groups";
  if(endInfo.type==="champion" || endInfo.type==="runnerup" || endInfo.type==="groups") return endInfo.type;
  return "playoffs";
}
function ascensaoCareerStageEnd(nomeEtapa, journeySlice, mvp){
  const c = state.carreira;
  if(!c || !c.atributos) return null;
  const tr = state.tournament || {};
  const phase = tr.ascensaoPhase;
  const endInfo = state.endInfo;
  const tipo = ascensaoPlacementType(endInfo);
  const me = ((state.campaignStats && state.campaignStats.us) || []).find(p=>p.isCharacter);
  const series = (journeySlice||[]).length;
  const k = me ? me.k : 0, d = me ? me.d : 0, a = me ? me.a : 0;
  const rating = series ? (k + 0.4*a) / Math.max(1, d) : 0;
  const isMvp = !!(mvp && mvp.isCharacter);
  // pontos de treino
  let pontos = 2 + Math.floor(series/3);
  if(rating>=1.2) pontos += 1;
  if(isMvp) pontos += 1;
  if(tipo==="champion") pontos += 1;
  c.treinoPontos = (c.treinoPontos||0) + pontos;
  ascensaoApplyExperience(series);
  // fama
  const tabela = ASC_FAME_TABLE[ascensaoPhaseFameKey(phase)] || ASC_FAME_TABLE.regional;
  let dFama = tabela[tipo]||0;
  if(isMvp) dFama += 4;
  if(series && rating>=1.25) dFama += 2;
  else if(series && rating<0.8) dFama -= 1;
  if(series && rating>=1.1) dFama += series*0.15; // jogar bem chama atenção mesmo perdendo
  const famaAntes = c.fama;
  ascensaoAddFame(dFama);
  // estatísticas da temporada
  const ts = c.temporadaStats || (c.temporadaStats = {k:0,d:0,a:0,series:0,mvps:0});
  ts.k += k; ts.d += d; ts.a += a; ts.series += series; if(isMvp) ts.mvps++;
  // notícias
  const timeNome = phase==="worldcup" || phase==="encQualifier" ? c.nacao : c.time;
  if(tipo==="champion" && phase!=="qualifier" && ascensaoPhaseFameKey(phase)!=="qualifier"){
    ascensaoNews(L3(`${timeNome} é campeã do ${nomeEtapa}`, `${timeNome} win ${nomeEtapa}`, `${timeNome} gana ${nomeEtapa}`), "titulo");
  }
  if(isMvp) ascensaoNews(L3(`${c.nome} é eleito MVP do ${nomeEtapa}`, `${c.nome} named ${nomeEtapa} MVP`, `${c.nome} es elegido MVP de ${nomeEtapa}`), "premio");
  // entrevista: sempre depois de título, às vezes nas outras etapas
  let entrevista = null;
  if(series>0 && (tipo==="champion" || Math.random()<0.35)) entrevista = ascensaoPickInterview(tipo, nomeEtapa);
  return {pontos, rating: Math.round(rating*100)/100, k, d, a, series, dFama: Math.round((c.fama-famaAntes)*10)/10, entrevista};
}

/* ---------- Entrevistas ---------- */
function ascensaoPickInterview(tipo, nomeEtapa){
  const venceu = tipo==="champion";
  const pergunta = venceu
    ? L3(`O que esse título do ${nomeEtapa} significa pra você?`, `What does this ${nomeEtapa} title mean to you?`, `¿Qué significa este título de ${nomeEtapa} para ti?`)
    : tipo==="runnerup"
      ? L3("Bateu na trave. O que faltou na final?", "So close. What was missing in the final?", "Por poco. ¿Qué faltó en la final?")
      : L3(`Como você avalia a campanha no ${nomeEtapa}?`, `How do you rate your ${nomeEtapa} run?`, `¿Cómo evalúas la campaña en ${nomeEtapa}?`);
  return {pergunta, opcoes:[
    {id:"humilde", texto: venceu ? L3("Mérito do time inteiro, eu só fiz minha parte.","It's the whole team's merit, I just did my part.","Es mérito de todo el equipo, solo hice mi parte.")
                                 : L3("A culpa é de todos, inclusive minha. Vamos voltar mais fortes.","We all share the blame, me included. We'll come back stronger.","La culpa es de todos, incluida la mía. Volveremos más fuertes.")},
    {id:"confiante", texto: venceu ? L3("Eu sabia que a gente ia ganhar. E isso é só o começo.","I knew we'd win. And this is just the start.","Sabía que íbamos a ganar. Y esto es solo el comienzo.")
                                   : L3("Eu fiz o meu. No próximo evento a história vai ser outra.","I did my job. Next event will be different.","Hice lo mío. En el próximo evento será distinto.")},
    {id:"polemica", texto: venceu ? L3("Ninguém nessa região chega perto da gente. Podem anotar.","Nobody in this region comes close to us. Write it down.","Nadie en esta región se nos acerca. Anótenlo.")
                                  : L3("Tem gente no meu time que precisa treinar mais.","Some people on my team need to practice more.","Hay gente en mi equipo que necesita entrenar más.")},
  ]};
}
const ASC_INTERVIEW_EFFECTS = {humilde:{fama:1, quimica:6}, confiante:{fama:3, quimica:1}, polemica:{fama:6, quimica:-10}};
function ascensaoAnswerInterview(id){
  const c = state.carreira;
  const s = c.stageSummary;
  if(!s || !s.carreira || !s.carreira.entrevista || s.carreira.entrevistaResp) return;
  const ef = ASC_INTERVIEW_EFFECTS[id]; if(!ef) return;
  ascensaoAddFame(ef.fama);
  c.quimica = Math.max(0, Math.min(100, (c.quimica===undefined?50:c.quimica) + ef.quimica));
  s.carreira.entrevistaResp = id;
  if(id==="polemica") ascensaoNews(L3(`${c.nome} causa polêmica em entrevista`, `${c.nome} sparks controversy in interview`, `${c.nome} causa polémica en una entrevista`), "entrevista");
}

/* ---------- Propostas por fama ---------- */
// Que times aceitam fazer proposta pro jogador, dado o nível de fama e o overall dele.
function ascensaoOfferAllowed(org, c, strengthRank){
  const partner = orgIsPartner(org);
  const ovr = ascensaoAttrOverall(c);
  if(!partner) return c.fama < 70 && ovr < 88; // estrelas não vão mais pra time de Challengers
  if(ovr < 76) return false;
  if(c.fama >= 50 || ovr >= 85) return true;
  // olheiros: overall alto também chama atenção dos parceiros mais fracos do território
  if(c.fama >= 20 || ovr >= 79) return strengthRank >= 0.5;
  return false;
}
function ascensaoOfferWeightByFame(org, c, strengthRank){
  const partner = orgIsPartner(org);
  const ovr = ascensaoAttrOverall(c);
  if(!partner) return (c.fama < 25 && ovr < 81) ? 3 : ovr >= 84 ? 0.4 : 1;
  if(c.fama >= 75) return 6 + (1-strengthRank)*6; // os grandes disputam a estrela
  return 6;
}

// Proposta só faz sentido se o time é do território onde o jogador já joga ou de um circuito
// ligado à nacionalidade dele. Ir pra outro continente só acontece com estrela em time parceiro.
function ascensaoOfferMakesSense(org, c){
  const terr = ORG_TERRITORY[org];
  const prefs = countryTransferPrefs(c.nacionalidade) || [];
  const casa = prefs.includes(ORG_SUB[org]) || COUNTRY_TO_REGION[c.nacionalidade]===terr;
  if(casa) return true;
  if(terr===c.regiao) return orgIsPartner(org) || ORG_SUB[org]===ORG_SUB[c.time];
  return orgIsPartner(org) && c.fama >= 60;
}

/* ---------- Calendário ---------- */
function ascensaoCalendarHTML(){
  const c = state.carreira;
  if(!c) return "";
  const feitos = {};
  (c.seasonStages||[]).forEach(s=>{ if(ASCENSAO_STAGE_SEQ.includes(s.key)) feitos[s.key] = s; });
  let proximoMarcado = false;
  const itens = ASCENSAO_STAGE_SEQ.map(k=>{
    const s = feitos[k];
    let cls = "", txt = "";
    if(s && s.notQualified){ cls = "muted"; txt = L3("fora","out","fuera"); }
    else if(s){ cls = "done"; txt = s.placement ? ascensaoRegionalPlacementLabel(s.placement, null, true) : (s.resultado ? ascensaoResultLabel(s.resultado) : "✓"); }
    else if(!proximoMarcado){ cls = "next"; txt = L3("próximo","next","siguiente"); proximoMarcado = true; }
    return `<div class="asc-cal-item ${cls}"><div class="asc-cal-name">${ascensaoStageName(k)}</div><div class="asc-cal-st mono">${txt}</div></div>`;
  });
  if(isAscensaoWorldCupSeason(c.temporada)) itens.push(`<div class="asc-cal-item ${proximoMarcado?'':'next'}"><div class="asc-cal-name">ENC</div><div class="asc-cal-st mono">${L3("seleções","nations","selecciones")}</div></div>`);
  return `<div class="asc-cal" aria-label="${L3("Calendário da temporada","Season calendar","Calendario de la temporada")}">
    <div class="asc-cal-title mono">${L3("Calendário","Calendar","Calendario")} ${ascensaoYear(c.temporada)}</div>
    <div class="asc-cal-row">${itens.join("")}</div></div>`;
}

/* ---------- Convocação pra ENC ---------- */
function ascensaoCalledUp(){
  const c = state.carreira;
  if(!c.atributos) return true;
  const ovr = ascensaoAttrOverall(c);
  const pool = ascensaoSelecaoPlayerObjects(c.nacao).map(p=>p.overall).sort((a,b)=>b-a);
  if(pool.length<5) return true;
  if(c.fama>=55) return true;
  return ovr >= pool[4] - 1;
}

/* ---------- Prêmios da temporada ---------- */
function ascensaoSeasonAwards(){
  const c = state.carreira;
  const ts = c.temporadaStats || {k:0,d:0,a:0,series:0,mvps:0};
  const rating = ts.series ? (ts.k + 0.4*ts.a)/Math.max(1, ts.d) : 0;
  const pts = c.seasonPoints || {};
  const titulosAno = (c.seasonStages||[]).filter(s=>s.placement && s.placement.type==="champion" && ["masters1","masters2","ewc"].includes(s.key)).length
    + ((c.seasonStages||[]).some(s=>s.key==="champions" && s.resultado==="champion") ? 2 : 0);
  const lista = [];
  const snap = c.orgRostersSnapshot || ASCENSAO_TEAM_ROSTERS;
  Object.values(TEAM_REGIONS).flat().forEach(org=>{
    ((snap[org]||{}).players||[]).filter(Boolean).forEach(n=>{
      const p = poolGet(n); if(!p) return;
      lista.push({nome:p.name, time:org, score: p.overall + (pts[org]||0)/4 + Math.random()*3});
    });
  });
  const ovr = ascensaoAttrOverall(c);
  const meuScore = ovr + (pts[c.time]||0)/4 + (rating-1)*12 + ts.mvps*2 + titulosAno*3;
  lista.push({nome:c.nome, time:c.time, score:meuScore, eu:true});
  lista.sort((a,b)=>b.score-a.score);
  const pos = lista.findIndex(x=>x.eu) + 1;
  const r = {pos, top: lista.slice(0,5).map(x=>({nome:x.nome, time:x.time, eu:!!x.eu})), rating: Math.round(rating*100)/100,
             k:ts.k, d:ts.d, a:ts.a, series:ts.series, mvps:ts.mvps, jogadorDoAno: pos===1, selecao: pos<=5};
  if(r.jogadorDoAno){ c.premios.jogadorDoAno++; ascensaoAddFame(8); ascensaoNews(L3(`${c.nome} é o Jogador do Ano de ${ascensaoYear(c.temporada)}`, `${c.nome} is the ${ascensaoYear(c.temporada)} Player of the Year`, `${c.nome} es el Jugador del Año ${ascensaoYear(c.temporada)}`), "premio"); }
  else if(r.selecao){ c.premios.selecao++; ascensaoAddFame(4); ascensaoNews(L3(`${c.nome} entra na Seleção do Ano (#${pos})`, `${c.nome} makes the Team of the Year (#${pos})`, `${c.nome} entra en el Equipo del Año (#${pos})`), "premio"); }
  c.temporadaStats = {k:0,d:0,a:0,series:0,mvps:0};
  return r;
}

/* ---------- Hall da Fama ---------- */
function ascensaoLegacy(){
  const c = state.carreira;
  const mundial = c.historico.reduce((n,h)=>n+ascensaoWorldTitleCount(h),0);
  const regional = c.historico.reduce((n,h)=>n+ascensaoRegionalTitleCount(h),0);
  const copa = c.historico.filter(h=>h.copaResultado==="champion").length;
  const pr = c.premios || {jogadorDoAno:0, selecao:0};
  const score = mundial*10 + regional*3 + copa*8 + (c.mvpCount||0)*2 + pr.jogadorDoAno*6 + pr.selecao*2 + Math.max(0,(c.maxOverall||80)-80);
  const nivel = score>=80 ? L3("Lenda do VALORANT","VALORANT Legend","Leyenda de VALORANT")
    : score>=45 ? L3("Hall da Fama","Hall of Fame","Salón de la Fama")
    : score>=20 ? L3("Carreira de respeito","Respected career","Carrera respetable")
    : L3("Carreira modesta","Modest career","Carrera modesta");
  return {score, nivel, mundial, regional, copa};
}
