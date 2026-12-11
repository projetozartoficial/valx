/* ==========================================================
   leilao.js — Modo Leilão (você + bots, de 4 a 16 participantes)
   Todo mundo começa com o mesmo saldo. Craques e técnicos são sorteados um a um e
   quem der o maior lance leva. Cada time precisa de Duelista, Iniciador, Controlador,
   Sentinela, Flex e Técnico. Depois do leilão: liga em turno único + playoffs, com a
   força de cada time calculada pelo motor do VALX.
   ========================================================== */

function LX(pt,en,es){ return state.lang==="en" ? en : state.lang==="es" ? es : pt; }
const LX_SLOTS = ["duelist","initiator","controller","sentinel","flex","coach"];
const LX_BOT_NAMES = ["Faísca","Trovão","Nuvem","Coruja","Pimenta","Raposa","Tufão","Cometa","Granito","Vulto","Brasa","Neon","Pixel","Quartzo","Ciclone","Mamute","Lince","Sombra","Jaguar","Orvalho"];
const LX_DEFAULTS = {nick:"", participants:8, budget:100, seconds:12, hideOverall:false};
let lxTimerHandle = null;

function lxMoney(v){ return "R$ " + Math.round(v); }
function lxSlotLabel(s){ return s==="coach" ? LX("Técnico","Coach","Entrenador") : roleLabel(s); }
function lxUniqueCoaches(){
  const seen = new Set(); const out = [];
  [...COACHES, ...Object.keys(COACH_BUFFS)].forEach(n=>{ const k=n.toLowerCase(); if(!seen.has(k)){ seen.add(k); out.push(n); } });
  return out;
}
function lxCoachQuality(name){ return Math.max(0, Math.min(1, coachBuff(name)/7)); }
function lxPlayerQuality(p){ return Math.max(0, Math.min(1, (p.overall-80)/14)); }

// Sorteio ponderado sem repetição (peso maior = mais chance de aparecer cedo).
function lxWeightedPick(list, weightFn, k){
  const pool = list.slice(); const out = [];
  while(out.length<k && pool.length){
    const ws = pool.map(x=>Math.max(0.01, weightFn(x)));
    let r = Math.random()*ws.reduce((a,b)=>a+b,0);
    let i = 0; for(; i<ws.length; i++){ r -= ws[i]; if(r<=0) break; }
    i = Math.min(i, pool.length-1);
    out.push(pool.splice(i,1)[0]);
  }
  return out;
}

function lxBuildQueue(n){
  const seen = new Set();
  const players = POOL.filter(p=>{ const k=p.name.toLowerCase(); if(seen.has(k)) return false; seen.add(k); return true; });
  const peso = p=>Math.pow(Math.max(1, p.overall-79), 2.2);
  const lots = [];
  const porFuncao = {duelist:1.35, initiator:1.35, controller:1.35, sentinel:1.35, flex:0.9};
  Object.entries(porFuncao).forEach(([role,mult])=>{
    const cands = players.filter(p=>p.roles[0]===role);
    lxWeightedPick(cands, peso, Math.ceil(n*mult)).forEach(p=>lots.push({kind:"player", p}));
  });
  lxWeightedPick(lxUniqueCoaches(), c=>1+coachBuff(c), Math.ceil(n*1.45)).forEach(c=>lots.push({kind:"coach", name:c}));
  return shuffle(lots);
}

function lxOpenSlots(team){ return LX_SLOTS.filter(s=>!team.slots[s]); }
// Vagas que esse lote pode ocupar no time (Flex aceita qualquer jogador).
function lxFitSlots(team, lot){
  if(lot.kind==="coach") return team.slots.coach ? [] : ["coach"];
  const out = lot.p.roles.filter(r=>r!=="flex" && LX_SLOTS.includes(r) && !team.slots[r]);
  if(!team.slots.flex) out.push("flex");
  return out;
}
function lxReserve(team){ return Math.max(0, lxOpenSlots(team).length-1); }
function lxMaxBid(team){ return team.money - lxReserve(team); }
function lxCanUse(team, lot){ return lxFitSlots(team, lot).length>0; }

function lxStart(cfg){
  const n = Math.max(4, Math.min(16, cfg.participants|0));
  const nomes = shuffle(LX_BOT_NAMES);
  const teams = [];
  for(let i=0;i<n;i++){
    const isYou = i===0;
    teams.push({
      id: "t"+i, isYou,
      name: isYou ? (sanitizeUserText(cfg.nick, 16).trim() || LX("Você","You","Tú")) : ("Bot " + (nomes[i-1] || ("#"+i))),
      money: cfg.budget, spent: 0, slots: {}, prices: {},
      style: 0.8 + Math.random()*0.5,       // quão "gastador" o bot é
      starLover: Math.random()<0.35          // alguns bots topam estourar o saldo num craque
    });
  }
  state.leilao = {cfg:{...cfg, participants:n}, teams, queue: lxBuildQueue(n), lotIdx:-1, lot:null,
    price:0, leader:null, timer:0, passed:false, fast:false, bids:[], sales:[], phase:"auction"};
  state.difficulty = "leilao";
  state.screen = "leilaoLive";
  lxNextLot();
  render();
  lxEnsureTimer();
}

function lxAllFull(){ return state.leilao.teams.every(t=>lxOpenSlots(t).length===0); }

function lxNextLot(){
  const L = state.leilao;
  while(true){
    L.lotIdx++;
    if(lxAllFull() || L.lotIdx>=L.queue.length){ lxFinishAuction(); return; }
    const lot = L.queue[L.lotIdx];
    if(L.teams.some(t=>lxCanUse(t, lot))){ L.lot = lot; break; }
  }
  L.price = 0; L.leader = null; L.bids = [];
  L.yourSlot = null;
  L.timer = L.cfg.seconds;
  const you = L.teams[0];
  L.passed = !lxCanUse(you, L.lot) || lxMaxBid(you)<1;
  L.fast = L.passed;
  // valor que cada bot dá pra esse lote (decidido uma vez por lote, com um pouco de ruído)
  L.lot.values = {};
  L.teams.forEach(t=>{ if(!t.isYou) L.lot.values[t.id] = lxBotValue(t, L.lot); });
}

function lxBotValue(team, lot){
  const L = state.leilao;
  if(!lxCanUse(team, lot)) return 0;
  const porVaga = L.cfg.budget/6;
  let v;
  if(lot.kind==="coach"){
    const q = lxCoachQuality(lot.name);
    v = porVaga*(0.3 + 1.8*Math.pow(q,1.5));
  } else {
    const q = lxPlayerQuality(lot.p);
    v = porVaga*(0.35 + 2.6*Math.pow(q,2.2));
    if(team.starLover && lot.p.overall>=90) v *= 1.35;
  }
  v *= team.style * (0.85 + Math.random()*0.3);
  // escassez: se faltam poucos lotes que servem pro time, o bot aperta
  const restantes = L.queue.slice(L.lotIdx+1).filter(l=>lxCanUse(team,l)).length;
  if(restantes < lxOpenSlots(team).length*2) v *= 1.3;
  // ritmo: não torrar tudo cedo (craque de verdade é exceção)
  const ritmo = (team.money/Math.max(1,lxOpenSlots(team).length)) * (team.starLover?3.2:2.4);
  v = Math.min(v, ritmo, lxMaxBid(team));
  return Math.max(1, Math.floor(v));
}

function lxPlaceBid(team, amount){
  const L = state.leilao;
  if(!L || !L.lot || amount<=L.price || amount>lxMaxBid(team) || !lxCanUse(team, L.lot)) return false;
  L.price = amount; L.leader = team.id;
  L.bids.unshift({name:team.name, amount, you:team.isYou});
  L.bids = L.bids.slice(0,6);
  L.timer = Math.max(L.timer, Math.min(L.cfg.seconds, 4));
  return true;
}

function lxBotsAct(dt){
  const L = state.leilao;
  const bots = shuffle(L.teams.filter(t=>!t.isYou && t.id!==L.leader));
  for(const b of bots){
    const v = L.lot.values[b.id] || 0;
    const next = L.price+1;
    if(v < next || lxMaxBid(b) < next) continue;
    const chance = (L.timer<3 ? 0.55 : 0.22) * (dt/0.25);
    if(Math.random() < chance){
      const folga = v - L.price;
      let inc = 1;
      if(folga>15 && Math.random()<0.3) inc = 5; else if(folga>6 && Math.random()<0.35) inc = 2;
      lxPlaceBid(b, Math.min(L.price+inc, v, lxMaxBid(b)));
      return; // no máximo um lance por tique, pra dar tempo de ver
    }
  }
}

function lxAssign(team, lot, price){
  const fits = lxFitSlots(team, lot);
  const L = state.leilao;
  // você escolhe a função quando o jogador faz mais de uma; os bots ficam com a primeira
  const slot = (team.isYou && L && L.yourSlot && fits.includes(L.yourSlot)) ? L.yourSlot : fits[0];
  team.slots[slot] = lot.kind==="coach" ? {coach:lot.name} : {p:lot.p};
  team.prices[slot] = price;
  team.money -= price; team.spent += price;
  return slot;
}

function lxCloseLot(){
  const L = state.leilao;
  const nome = L.lot.kind==="coach" ? L.lot.name : L.lot.p.name;
  if(L.leader){
    const t = L.teams.find(x=>x.id===L.leader);
    lxAssign(t, L.lot, L.price);
    L.sales.unshift({name:nome, team:t.name, price:L.price, you:t.isYou});
    if(typeof announce==="function") announce(LX(`${nome} vendido para ${t.name} por R$ ${L.price}.`,`${nome} sold to ${t.name} for R$ ${L.price}.`,`${nome} vendido a ${t.name} por R$ ${L.price}.`));
  } else {
    L.sales.unshift({name:nome, team:null, price:0});
  }
  L.sales = L.sales.slice(0,8);
  lxNextLot();
}

function lxTick(dt){
  const L = state.leilao;
  if(!L || L.phase!=="auction" || !L.lot) return;
  lxBotsAct(dt);
  L.timer -= dt;
  if(L.timer<=0) lxCloseLot();
}

function lxEnsureTimer(){
  if(lxTimerHandle) return;
  let last = performance.now();
  lxTimerHandle = setInterval(()=>{
    const L = state.leilao;
    if(state.screen!=="leilaoLive" || !L || L.phase!=="auction"){ clearInterval(lxTimerHandle); lxTimerHandle=null; return; }
    const now = performance.now(); let real = Math.min(0.5,(now-last)/1000); last = now;
    const idxAntes = L.lotIdx;
    const passos = L.fast ? 8 : 1;
    for(let i=0;i<passos && L.phase==="auction" && L.lotIdx===idxAntes;i++) lxTick(real);
    if(L.phase!=="auction"){ render(); return; }
    if(L.lotIdx!==idxAntes) render(); else lxPaintLive();
  }, 120);
}

// Termina o leilão na hora (simula todos os lotes que faltam sem você).
function lxSimulateRest(){
  const L = state.leilao;
  let guard = 0;
  while(L.phase==="auction" && guard++<20000){ L.passed = true; L.fast = true; lxTick(0.25); }
  render();
}

function lxFinishAuction(){
  const L = state.leilao;
  L.phase = "done"; L.lot = null;
  // vagas que sobraram: completadas de graça com quem não foi vendido (os mais fracos primeiro)
  const usados = new Set();
  L.teams.forEach(t=>LX_SLOTS.forEach(s=>{ const v=t.slots[s]; if(v) usados.add((v.p?v.p.name:v.coach).toLowerCase()); }));
  const seen = new Set();
  const livres = POOL.filter(p=>{ const k=p.name.toLowerCase(); if(usados.has(k)||seen.has(k)) return false; seen.add(k); return true; }).sort((a,b)=>a.overall-b.overall);
  const coachesLivres = lxUniqueCoaches().filter(c=>!usados.has(c.toLowerCase())).sort((a,b)=>coachBuff(a)-coachBuff(b));
  L.teams.forEach(t=>{
    lxOpenSlots(t).forEach(s=>{
      if(s==="coach"){ const c = coachesLivres.shift(); if(c){ t.slots.coach={coach:c, sobra:true}; t.prices.coach=0; } return; }
      const i = livres.findIndex(p=>s==="flex" || p.roles.includes(s));
      if(i>=0){ const p = livres.splice(i,1)[0]; t.slots[s]={p, sobra:true}; t.prices[s]=0; }
    });
  });
  L.teams.forEach(t=>{
    t.roster = ["duelist","flex","initiator","controller","sentinel"].map(s=>t.slots[s]&&t.slots[s].p).filter(Boolean);
    t.coach = t.slots.coach ? t.slots.coach.coach : null;
    t.rating = teamOverall(t.roster);
    const comp = compositionBonus(t.roster, false);
    t.power = Math.round((t.rating + (coachBuff(t.coach) + (comp.attack+comp.defense)/2 + chemistryBonus(t.roster, t.coach))*BUFF_DAMPING)*10)/10;
  });
  if(state.screen==="leilaoLive") state.screen = "leilaoTeams";
}

/* ---------------- LIGA + PLAYOFFS ---------------- */
function lxStartLeague(){
  const L = state.leilao;
  L.schedule = roundRobinSchedule(L.teams.map(t=>t.id), true);
  L.round = 0; L.results = [];
  L.table = {}; L.teams.forEach(t=>{ L.table[t.id] = {w:0,l:0,mw:0,ml:0,rw:0,rl:0}; });
  L.phase = "league";
  state.screen = "leilaoLeague";
  render();
}
function lxTeam(id){ return state.leilao.teams.find(t=>t.id===id); }
function lxEngineTeam(t){ return {id:t.id, name:t.name, roster:t.roster, coach:t.coach, ac:null, rating:t.rating}; }
function lxPlayMatch(aId, bId, mapsToWin){
  const A = lxEngineTeam(lxTeam(aId)), B = lxEngineTeam(lxTeam(bId));
  const r = decideMatchWinnerWithRounds(A, B, mapsToWin);
  const aWon = r.winner.id===aId;
  return {a:aId, b:bId, ma: aWon?r.scoreWinner:r.scoreLoser, mb: aWon?r.scoreLoser:r.scoreWinner, ra:r.roundsA, rb:r.roundsB, winner:r.winner.id};
}
function lxPlayRound(){
  const L = state.leilao;
  if(L.round>=L.schedule.length) return;
  const res = L.schedule[L.round].map(([a,b])=>lxPlayMatch(a,b,2));
  res.forEach(m=>{
    const A=L.table[m.a], B=L.table[m.b];
    if(m.winner===m.a){ A.w++; B.l++; } else { B.w++; A.l++; }
    A.mw+=m.ma; A.ml+=m.mb; B.mw+=m.mb; B.ml+=m.ma;
    A.rw+=m.ra; A.rl+=m.rb; B.rw+=m.rb; B.rl+=m.ra;
  });
  L.results.push(res);
  L.round++;
}
function lxStandings(){
  const L = state.leilao;
  return L.teams.map(t=>({t, s:L.table[t.id]})).sort((x,y)=>
    (y.s.w-x.s.w) || ((y.s.mw-y.s.ml)-(x.s.mw-x.s.ml)) || ((y.s.rw-y.s.rl)-(x.s.rw-x.s.rl)) || (x.t.spent-y.t.spent));
}
function lxPlayPlayoffs(){
  const L = state.leilao;
  const top = lxStandings().slice(0,4).map(x=>x.t.id);
  const s1 = lxPlayMatch(top[0], top[3], 2);
  const s2 = lxPlayMatch(top[1], top[2], 2);
  const final = lxPlayMatch(s1.winner, s2.winner, 3);
  L.playoffs = {semis:[s1,s2], final, champion: final.winner, seeds: top};
  L.phase = "final";
  state.screen = "leilaoFinal";
  render();
}

/* ---------------- TELAS ---------------- */
function lxLotCardHTML(lot, hide){
  if(lot.kind==="coach"){
    const b = coachBuff(lot.name);
    return `<div class="lx-lot">
      <div class="lx-lot-role mono">${LX("TÉCNICO","COACH","ENTRENADOR")}</div>
      <h1 class="lx-lot-name">${lot.name} ${countryFlag(COACH_COUNTRY[lot.name.toLowerCase()])}</h1>
      <div class="lx-lot-ovr mono">${hide ? "BUFF ??" : "BUFF +"+b}</div>
    </div>`;
  }
  const p = lot.p;
  return `<div class="lx-lot">
    <div class="lx-lot-role mono">${p.roles.map(r=>roleLabel(r).toUpperCase()).join(" · ")}</div>
    <h1 class="lx-lot-name">${p.name} ${playerFlag(p)}</h1>
    <div class="lx-lot-ovr mono">${hide ? "OVR ??" : "OVR "+p.overall}</div>
  </div>`;
}
function lxSlotsHTML(team, hide){
  return `<div class="lx-slots">${LX_SLOTS.map(s=>{
    const v = team.slots[s];
    const nome = v ? (v.p ? `${v.p.name} ${playerFlag(v.p)}` : `${v.coach} ${countryFlag(COACH_COUNTRY[v.coach.toLowerCase()])}`) : `<span class="muted">—</span>`;
    const extra = v ? (v.p ? (hide?"":` <span class="mono muted">${v.p.overall}</span>`) : (hide?"":` <span class="mono muted">+${coachBuff(v.coach)}</span>`)) : "";
    const preco = v ? `<span class="mono">${v.sobra ? LX("sobra","leftover","sobra") : lxMoney(team.prices[s])}</span>` : "";
    return `<div class="lx-slot ${v?"filled":""}"><span class="lx-slot-k mono">${lxSlotLabel(s)}</span><span class="lx-slot-v">${nome}${extra}</span>${preco}</div>`;
  }).join("")}</div>`;
}

function leilaoSetupHTML(){
  const c = state.leilaoCfg || (state.leilaoCfg = {...LX_DEFAULTS});
  const opt = (name, vals, cur, fmt)=>`<div class="lx-opts">${vals.map(v=>`<button class="lx-opt ${v===cur?"active":""}" data-lxcfg="${name}" data-v="${v}">${fmt?fmt(v):v}</button>`).join("")}</div>`;
  return `
  <div class="panel angle">
    <div class="eyebrow mono">${LX("MODO LEILÃO","AUCTION MODE","MODO SUBASTA")}</div>
    <h1 class="hero" style="font-size:24px;">${LX("Leilão VALX","VALX Auction","Subasta VALX")}</h1>
    <p class="lead">${LX(
      "Todo mundo começa com o mesmo saldo. Craques e técnicos são sorteados um a um e quem der o maior lance leva. Monte Duelista, Iniciador, Controlador, Sentinela, Flex e Técnico, e depois dispute a liga contra os bots.",
      "Everyone starts with the same budget. Players and coaches are drawn one by one and the highest bid wins. Build a Duelist, Initiator, Controller, Sentinel, Flex and Coach, then play the league against the bots.",
      "Todos empiezan con el mismo saldo. Jugadores y entrenadores se sortean uno a uno y gana la puja más alta. Arma Duelista, Iniciador, Controlador, Centinela, Flex y Entrenador, y luego juega la liga contra los bots.")}</p>

    <label class="test-slot-label" for="lx-nick" style="display:block;margin:6px 0 6px;">${LX("Seu apelido","Your nickname","Tu apodo")}</label>
    <input type="text" id="lx-nick" class="lx-input" maxlength="16" value="${escapeHTML(c.nick||"")}" placeholder="${LX("Você","You","Tú")}" aria-describedby="lx-nick-hint" autocomplete="off"/>
    <p class="field-hint" id="lx-nick-hint">${LG("Não é salvo nem enviado: fica só nesta partida, no seu aparelho.","Not saved or sent: it stays in this game only, on your device.","No se guarda ni se envía: queda solo en esta partida, en tu dispositivo.")} <button type="button" class="inline-link" data-legal="privacy">${LG("Política de Privacidade","Privacy Policy","Política de Privacidad")}</button></p>

    <div class="lx-field-label mono">${LX("PARTICIPANTES (VOCÊ + BOTS)","PLAYERS (YOU + BOTS)","PARTICIPANTES (TÚ + BOTS)")}</div>
    <div class="lx-stepper">
      <button class="btn secondary" data-lxstep="-1" aria-label="${LX("Menos","Fewer","Menos")}">−</button>
      <div class="lx-step-v mono" id="lx-part">${c.participants}</div>
      <button class="btn secondary" data-lxstep="1" aria-label="${LX("Mais","More","Más")}">+</button>
    </div>

    <div class="lx-field-label mono">${LX("SALDO INICIAL","STARTING BUDGET","SALDO INICIAL")}</div>
    ${opt("budget",[50,100,200],c.budget,v=>"R$ "+v)}
    <div class="lx-field-label mono">${LX("SEGUNDOS POR LOTE","SECONDS PER LOT","SEGUNDOS POR LOTE")}</div>
    ${opt("seconds",[8,12,20],c.seconds,v=>v+"s")}
    <div class="lx-field-label mono">${LX("OVERALL","OVERALL","OVERALL")}</div>
    ${opt("hideOverall",["false","true"],String(c.hideOverall),v=>v==="true"?LX("Escondido","Hidden","Oculto"):LX("Visível","Visible","Visible"))}

    <div class="btn-row" style="margin-top:18px;">
      <button class="btn" id="lx-start-btn">${LX("Começar leilão","Start auction","Empezar subasta")}</button>
      <button class="btn secondary" id="lx-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>`;
}

function leilaoLiveHTML(){
  const L = state.leilao; const you = L.teams[0]; const hide = L.cfg.hideOverall;
  if(!L.lot) return `<div class="panel">…</div>`;
  const lotesRestantes = L.queue.length - L.lotIdx - 1;
  const outros = L.teams.slice(1).map(t=>`<div class="lx-part-row"><span>${t.name}</span><span class="mono muted">${lxOpenSlots(t).length===0?LX("completo","full","completo"):(6-lxOpenSlots(t).length)+"/6"}</span><span class="mono">${lxMoney(t.money)}</span></div>`).join("");
  const vendas = L.sales.map(s=>`<div class="lx-sale ${s.you?"you":""}"><span>${s.name}</span><span class="muted">${s.team ? "→ "+s.team : LX("sem lance","no bids","sin pujas")}</span><span class="mono">${s.team?lxMoney(s.price):""}</span></div>`).join("") || `<div class="muted" style="font-size:13px;">${LX("Nenhuma venda ainda.","No sales yet.","Ninguna venta aún.")}</div>`;
  return `
  <div class="panel angle lx-live">
    <div class="lx-head mono"><span>${LX("LOTE","LOT","LOTE")} ${L.lotIdx+1}</span><span class="muted">${LX("restam","left","quedan")} ${lotesRestantes}</span></div>
    <div class="lx-timer"><div class="lx-timer-fill" id="lx-timer-fill"></div></div>
    ${lxLotCardHTML(L.lot, hide)}
    <div class="lx-price-row">
      <div><div class="kpi-l mono">${LX("LANCE ATUAL","CURRENT BID","PUJA ACTUAL")}</div><div class="lx-price" id="lx-price"></div></div>
      <div style="text-align:right;"><div class="kpi-l mono">${LX("NA FRENTE","LEADING","VA GANANDO")}</div><div class="lx-leader" id="lx-leader"></div></div>
    </div>
    <div class="lx-time mono" id="lx-time"></div>
    <div class="lx-bid-row">
      <button class="btn" data-lxbid="1">+1</button>
      <button class="btn" data-lxbid="5">+5</button>
      <button class="btn" data-lxbid="10">+10</button>
      <button class="btn secondary" id="lx-pass-btn">${LX("Passar","Pass","Pasar")}</button>
    </div>
    <div class="lx-note" id="lx-note"></div>
    <div class="lx-slotpick" id="lx-slotpick" role="group" aria-label="${LX("Função do jogador no seu time","Player's role on your team","Función del jugador en tu equipo")}"></div>
    <div class="lx-bids" id="lx-bids"></div>
  </div>

  <div class="panel">
    <div class="kpis lx-kpis">
      <div class="kpi"><div class="kpi-l mono">${LX("SALDO","BUDGET","SALDO")}</div><div class="kpi-v">${lxMoney(you.money)}</div></div>
      <div class="kpi"><div class="kpi-l mono">${LX("RESERVA OBRIGATÓRIA","REQUIRED RESERVE","RESERVA OBLIGATORIA")}</div><div class="kpi-v">${lxMoney(lxReserve(you))}</div></div>
      <div class="kpi"><div class="kpi-l mono">${LX("LANCE MÁXIMO","MAX BID","PUJA MÁXIMA")}</div><div class="kpi-v">${lxMoney(Math.max(0,lxMaxBid(you)))}</div></div>
      <div class="kpi"><div class="kpi-l mono">${LX("ELENCO","ROSTER","PLANTILLA")}</div><div class="kpi-v">${6-lxOpenSlots(you).length}/6</div></div>
    </div>
    <p class="muted" style="font-size:12px;margin:8px 0 12px;">${LX("A reserva é R$ 1 por vaga que ainda falta depois desta, pra você sempre conseguir completar o time.","The reserve is R$ 1 for each slot still open after this one, so you can always complete your team.","La reserva es R$ 1 por cada plaza que falte después de esta, para que siempre puedas completar el equipo.")}</p>
    ${lxSlotsHTML(you, hide)}
  </div>

  <div class="panel">
    <h2 class="lx-h3">${LX("Participantes","Players","Participantes")}</h2>
    <div class="lx-parts">${outros}</div>
    <h2 class="lx-h3" style="margin-top:16px;">${LX("Últimas vendas","Latest sales","Últimas ventas")}</h2>
    ${vendas}
    <div class="btn-row" style="margin-top:16px;">
      <button class="btn secondary" id="lx-sim-btn">${LX("Simular o resto do leilão","Simulate the rest","Simular el resto")}</button>
    </div>
  </div>`;
}

function lxPaintLive(){
  const L = state.leilao; if(!L || !L.lot) return;
  const you = L.teams[0];
  const fill = document.getElementById("lx-timer-fill");
  if(!fill) return;
  const pct = Math.max(0, Math.min(1, L.timer/L.cfg.seconds));
  fill.style.width = (pct*100)+"%";
  fill.classList.toggle("low", L.timer<3);
  document.getElementById("lx-time").textContent = Math.max(0,L.timer).toFixed(1)+"s";
  document.getElementById("lx-price").textContent = L.leader ? lxMoney(L.price) : LX("sem lance","no bids","sin pujas");
  const lead = L.leader ? lxTeam(L.leader) : null;
  const leadEl = document.getElementById("lx-leader");
  leadEl.textContent = lead ? lead.name : "—";
  leadEl.classList.toggle("you", !!(lead && lead.isYou));
  const max = lxMaxBid(you);
  const podeUsar = lxCanUse(you, L.lot);
  document.querySelectorAll("[data-lxbid]").forEach(b=>{
    const v = L.price + parseInt(b.dataset.lxbid,10);
    b.disabled = L.passed || !podeUsar || L.leader===you.id || v>max;
  });
  const pass = document.getElementById("lx-pass-btn"); if(pass) pass.disabled = L.passed || L.leader===you.id;
  let nota = "";
  if(!podeUsar) nota = lxOpenSlots(you).length===0 ? LX("Seu time está completo. O leilão segue entre os bots.","Your team is complete. The bots keep bidding.","Tu equipo está completo. Los bots siguen pujando.") : LX("Você não tem vaga pra esse lote.","You have no open slot for this lot.","No tienes plaza libre para este lote.");
  else if(L.leader===you.id) nota = LX("Você está na frente.","You are leading.","Vas ganando.");
  else if(L.passed) nota = LX("Você passou esse lote.","You passed on this lot.","Pasaste este lote.");
  else if(L.price+1>max) nota = LX("O lance passou do seu máximo.","The bid is above your max.","La puja supera tu máximo.");
  else nota = LX("Vai pra: ","Goes to: ","Va a: ") + lxSlotLabel(lxYourSlot(you, L.lot));
  document.getElementById("lx-note").textContent = nota;
  lxPaintSlotPick(you, podeUsar);
  document.getElementById("lx-bids").innerHTML = L.bids.map(b=>`<div class="lx-bid ${b.you?"you":""}"><span>${b.name}</span><span class="mono">${lxMoney(b.amount)}</span></div>`).join("");
}

// Função em que o jogador do lote vai entrar no seu time (a escolhida, ou a primeira que cabe).
function lxYourSlot(you, lot){
  const L = state.leilao;
  const fits = lxFitSlots(you, lot);
  return (L.yourSlot && fits.includes(L.yourSlot)) ? L.yourSlot : fits[0];
}
// Botões pra escolher a função quando o jogador do lote serve em mais de uma vaga.
function lxPaintSlotPick(you, podeUsar){
  const L = state.leilao;
  const el = document.getElementById("lx-slotpick");
  if(!el) return;
  const fits = (podeUsar && L.lot && L.lot.kind!=="coach") ? lxFitSlots(you, L.lot) : [];
  const atual = fits.length>1 ? lxYourSlot(you, L.lot) : "";
  const sig = fits.join(",")+"|"+atual;
  if(el.dataset.sig===sig) return;
  el.dataset.sig = sig;
  if(fits.length<2){ el.innerHTML = ""; return; }
  el.innerHTML = `<span class="lx-slotpick-l mono">${LX("Se ganhar, ele joga de:","If you win, he plays:","Si ganas, juega de:")}</span>`+
    fits.map(f=>`<button class="lx-slotbtn ${f===atual?"selected":""}" data-lxslot="${f}" aria-pressed="${f===atual}">${lxSlotLabel(f)}</button>`).join("");
  el.querySelectorAll("[data-lxslot]").forEach(b=>b.onclick = ()=>{ state.leilao.yourSlot = b.dataset.lxslot; lxPaintLive(); });
}
function leilaoTeamsHTML(){
  const L = state.leilao;
  const ord = L.teams.slice().sort((a,b)=>b.power-a.power);
  return `
  <div class="panel angle">
    <div class="eyebrow mono">${LX("FIM DO LEILÃO","AUCTION OVER","FIN DE LA SUBASTA")}</div>
    <h1 class="hero" style="font-size:24px;">${LX("Os times","The teams","Los equipos")}</h1>
    <p class="lead">${LX("Força = overall médio + técnico, composição e química, do jeito que o motor do VALX calcula. Vagas não preenchidas no leilão foram completadas de graça com quem sobrou.","Power = average overall + coach, composition and chemistry, as the VALX engine computes it. Slots left open were filled for free with leftover players.","Fuerza = overall medio + entrenador, composición y química, como lo calcula el motor de VALX. Las plazas vacías se completaron gratis con los que sobraron.")}</p>
    <div class="btn-row"><button class="btn" id="lx-league-btn">${LX("Começar a liga","Start the league","Empezar la liga")}</button></div>
  </div>
  ${ord.map((t,i)=>`
  <div class="panel lx-team ${t.isYou?"you":""}">
    <div class="lx-team-head"><span class="lx-team-pos mono">#${i+1}</span><span class="lx-team-name">${t.name}</span><span class="mono lx-team-pow">${LX("FORÇA","POWER","FUERZA")} ${t.power}</span></div>
    <div class="muted mono" style="font-size:11px;margin:2px 0 10px;">OVR ${t.rating} · ${LX("gastou","spent","gastó")} ${lxMoney(t.spent)} · ${LX("sobrou","left","quedó")} ${lxMoney(t.money)}</div>
    ${lxSlotsHTML(t, false)}
  </div>`).join("")}`;
}

function lxStandingsTableHTML(){
  const rows = lxStandings().map((x,i)=>{
    const s = x.s;
    return `<tr class="${x.t.isYou?"you":""} ${i<4?"qual":""}"><td class="mono">${i+1}</td><td>${x.t.name}</td><td class="mono">${s.w}-${s.l}</td><td class="mono">${(s.mw-s.ml)>=0?"+":""}${s.mw-s.ml}</td><td class="mono">${(s.rw-s.rl)>=0?"+":""}${s.rw-s.rl}</td><td class="mono">${lxMoney(x.t.spent)}</td></tr>`;
  }).join("");
  return `<div class="lx-table-wrap"><table class="lx-table">
    <thead><tr><th>#</th><th>${LX("Time","Team","Equipo")}</th><th>V-D</th><th>${LX("Mapas","Maps","Mapas")}</th><th>Rounds</th><th>${LX("Gasto","Spent","Gasto")}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}
function lxMatchLineHTML(m){
  const A = lxTeam(m.a), B = lxTeam(m.b);
  const you = A.isYou || B.isYou;
  return `<div class="lx-match ${you?"you":""}"><span class="${m.winner===m.a?"win":""}">${A.name}</span><span class="mono">${m.ma} - ${m.mb}</span><span class="${m.winner===m.b?"win":""}" style="text-align:right;">${B.name}</span></div>`;
}

function leilaoLeagueHTML(){
  const L = state.leilao;
  const total = L.schedule.length;
  const fim = L.round>=total;
  const ultima = L.results.length ? L.results[L.results.length-1] : null;
  return `
  <div class="panel angle">
    <div class="eyebrow mono">${LX("LIGA","LEAGUE","LIGA")} · ${LX("RODADA","ROUND","JORNADA")} ${Math.min(L.round,total)}/${total}</div>
    <h1 class="hero" style="font-size:22px;">${LX("Classificação","Standings","Clasificación")}</h1>
    <p class="muted" style="font-size:13px;margin:0 0 12px;">${LX("Turno único em MD3. Os 4 primeiros vão aos playoffs (semis MD3, final MD5).","Single round robin, Bo3. Top 4 go to the playoffs (Bo3 semis, Bo5 final).","Liguilla a una vuelta, al mejor de 3. Los 4 primeros van a playoffs (semis al mejor de 3, final al mejor de 5).")}</p>
    ${lxStandingsTableHTML()}
    <div class="btn-row" style="margin-top:14px;">
      ${fim ? `<button class="btn" id="lx-playoffs-btn">${LX("Jogar os playoffs","Play the playoffs","Jugar los playoffs")}</button>`
            : `<button class="btn" id="lx-round-btn">${LX("Próxima rodada","Next round","Siguiente jornada")}</button>
               <button class="btn secondary" id="lx-allrounds-btn">${LX("Simular até o fim","Simulate to the end","Simular hasta el final")}</button>`}
    </div>
  </div>
  ${ultima ? `<div class="panel"><h2 class="lx-h3">${LX("Rodada","Round","Jornada")} ${L.results.length}</h2>${ultima.map(lxMatchLineHTML).join("")}</div>` : ""}`;
}

function leilaoFinalHTML(){
  const L = state.leilao; const P = L.playoffs;
  const camp = lxTeam(P.champion);
  const you = L.teams[0];
  const pos = lxStandings().findIndex(x=>x.t.isYou)+1;
  // custo-benefício: mais vitórias na liga por real gasto
  const cb = L.teams.slice().sort((a,b)=>(L.table[b.id].w/Math.max(1,b.spent))-(L.table[a.id].w/Math.max(1,a.spent)))[0];
  let msg;
  if(camp.isYou) msg = LX("Você é o campeão do leilão!","You won the auction league!","¡Ganaste la liga de la subasta!");
  else if(P.final.a===you.id || P.final.b===you.id) msg = LX("Vice-campeão. Bateu na trave.","Runner-up. So close.","Subcampeón. Casi.");
  else if(P.seeds.includes(you.id)) msg = LX("Caiu na semifinal.","Out in the semifinals.","Eliminado en semifinales.");
  else msg = LX(`Terminou em ${pos}º na liga e ficou fora dos playoffs.`,`Finished #${pos} in the league, out of the playoffs.`,`Terminaste ${pos}º en la liga, fuera de playoffs.`);
  return `
  <div class="panel angle hero-panel">
    <div class="eyebrow mono">${LX("PLAYOFFS","PLAYOFFS","PLAYOFFS")}</div>
    <h1 class="hero" style="font-size:26px;">${camp.name} ${LX("campeão","champion","campeón")}</h1>
    <p class="lead" style="margin-bottom:12px;">${msg}</p>
    <h2 class="lx-h3">${LX("Semifinais","Semifinals","Semifinales")}</h2>
    ${P.semis.map(lxMatchLineHTML).join("")}
    <h2 class="lx-h3" style="margin-top:12px;">${LX("Final","Final","Final")}</h2>
    ${lxMatchLineHTML(P.final)}
    <div class="kpis" style="margin-top:16px;">
      <div class="kpi"><div class="kpi-l mono">${LX("MELHOR CUSTO-BENEFÍCIO","BEST VALUE","MEJOR RELACIÓN CALIDAD-PRECIO")}</div><div class="kpi-v" style="font-size:18px;">${cb.name}</div><div class="muted mono" style="font-size:11px;">${L.table[cb.id].w} ${LX("vitórias","wins","victorias")} · ${lxMoney(cb.spent)}</div></div>
      <div class="kpi"><div class="kpi-l mono">${LX("SEU TIME","YOUR TEAM","TU EQUIPO")}</div><div class="kpi-v" style="font-size:18px;">${pos}º · ${L.table[you.id].w}-${L.table[you.id].l}</div><div class="muted mono" style="font-size:11px;">${LX("gastou","spent","gastó")} ${lxMoney(you.spent)}</div></div>
    </div>
    <div class="btn-row" style="margin-top:16px;">
      <button class="btn" id="lx-again-btn">${LX("Novo leilão","New auction","Nueva subasta")}</button>
      <button class="btn secondary" id="lx-home-btn">${LX("Início","Home","Inicio")}</button>
    </div>
  </div>
  <div class="panel"><h2 class="lx-h3">${LX("Classificação final da liga","Final league standings","Clasificación final de la liga")}</h2>${lxStandingsTableHTML()}</div>`;
}

function leilaoScreenHTML(){
  if(state.screen==="leilaoSetup") return leilaoSetupHTML();
  if(state.screen==="leilaoLive") return leilaoLiveHTML();
  if(state.screen==="leilaoTeams") return leilaoTeamsHTML();
  if(state.screen==="leilaoLeague") return leilaoLeagueHTML();
  if(state.screen==="leilaoFinal") return leilaoFinalHTML();
  return "";
}

function leilaoAttachHandlers(){
  const c = state.leilaoCfg;
  const nick = document.getElementById("lx-nick");
  if(nick) nick.oninput = ()=>{ const limpo = sanitizeUserText(nick.value, 16); if(limpo!==nick.value.slice(0,16)) nick.value = limpo; c.nick = limpo; };
  document.querySelectorAll("[data-lxstep]").forEach(b=>b.onclick = ()=>{
    c.participants = Math.max(4, Math.min(16, c.participants + parseInt(b.dataset.lxstep,10))); render();
  });
  document.querySelectorAll("[data-lxcfg]").forEach(b=>b.onclick = ()=>{
    const k = b.dataset.lxcfg, v = b.dataset.v;
    c[k] = k==="hideOverall" ? v==="true" : parseInt(v,10); render();
  });
  const start = document.getElementById("lx-start-btn"); if(start) start.onclick = ()=>lxStart(c);
  const back = document.getElementById("lx-back-btn"); if(back) back.onclick = ()=>{ state.screen="intro"; render(); };

  document.querySelectorAll("[data-lxbid]").forEach(b=>b.onclick = ()=>{
    const L = state.leilao; const you = L.teams[0];
    if(lxPlaceBid(you, L.price + parseInt(b.dataset.lxbid,10))) lxPaintLive();
  });
  const pass = document.getElementById("lx-pass-btn");
  if(pass) pass.onclick = ()=>{ const L=state.leilao; L.passed = true; L.fast = true; lxPaintLive(); };
  const sim = document.getElementById("lx-sim-btn"); if(sim) sim.onclick = lxSimulateRest;
  if(state.screen==="leilaoLive"){ lxPaintLive(); lxEnsureTimer(); }

  const lg = document.getElementById("lx-league-btn"); if(lg) lg.onclick = lxStartLeague;
  const rd = document.getElementById("lx-round-btn"); if(rd) rd.onclick = ()=>{ lxPlayRound(); render(); };
  const all = document.getElementById("lx-allrounds-btn"); if(all) all.onclick = ()=>{ while(state.leilao.round<state.leilao.schedule.length) lxPlayRound(); render(); };
  const po = document.getElementById("lx-playoffs-btn"); if(po) po.onclick = lxPlayPlayoffs;
  const again = document.getElementById("lx-again-btn"); if(again) again.onclick = ()=>{ state.leilao=null; state.screen="leilaoSetup"; render(); };
  const home = document.getElementById("lx-home-btn"); if(home) home.onclick = ()=>{ state.leilao=null; state.difficulty=null; state.screen="intro"; render(); };
}
