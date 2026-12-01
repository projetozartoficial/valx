/* ==========================================================
   qualifiers.js — Open Qualifiers por sub-região (Ascensão)
   ========================================================== */

function ascensaoOrgStrength(org, snapshot){
  const base = (state.carreira && state.carreira.orgRostersSnapshot) || ASCENSAO_TEAM_ROSTERS;
  const names = (snapshot && snapshot[org]) || (base[org] && base[org].players) || [];
  const ovs = names.filter(Boolean).map(n=>{ const p = poolGet(n); return p ? p.overall : 70; });
  while(ovs.length<5) ovs.push(66);
  return ovs.reduce((a,b)=>a+b,0)/ovs.length;
}
// Sorteia n times sem repetir, com mais chance pra quem tem elenco mais forte.
function ascensaoWeightedPick(orgs, snapshot, n){
  const items = orgs.slice(); const out = [];
  while(out.length<n && items.length){
    const ws = items.map(o=>Math.pow(1.35, ascensaoOrgStrength(o, snapshot)-75));
    const tot = ws.reduce((a,b)=>a+b,0);
    let r = Math.random()*tot, i = 0;
    for(; i<ws.length-1; i++){ r -= ws[i]; if(r<=0) break; }
    out.push(items.splice(i,1)[0]);
  }
  return out;
}
// Open Qualifier por sub-região: 8 times não parceiros (os da sub-região primeiro, completando com
// outros não parceiros do território) disputam as vagas que aquela sub-região dá nos 12 times.
function ascensaoQualifierField(regiao, sub, playerOrg, snapshot){
  const ch = TERRITORY_CHALLENGERS[regiao]||[];
  const inSub = ch.filter(o=>ORG_SUB[o]===sub), others = ch.filter(o=>ORG_SUB[o]!==sub);
  const n = Math.min(8, ch.length);
  let picked = (playerOrg && inSub.includes(playerOrg))
    ? [playerOrg, ...ascensaoWeightedPick(inSub.filter(o=>o!==playerOrg), snapshot, Math.min(7, inSub.length-1))]
    : ascensaoWeightedPick(inSub, snapshot, Math.min(8, inSub.length));
  if(picked.length<n) picked = [...picked, ...ascensaoWeightedPick(others, snapshot, n-picked.length)];
  return picked;
}
function ascensaoNeedsLiveQualifier(regiao){
  const c = state.carreira;
  if(!c.time || orgIsPartner(c.time)) return false;
  if((ASCENSAO_FIXED_GUESTS[regiao]||[]).includes(c.time)) return false; // convidado: vai direto pro evento
  const ch = TERRITORY_CHALLENGERS[regiao]||[];
  return ch.length>=8 && ch.filter(o=>ORG_SUB[o]===ORG_SUB[c.time]).length>=2;
}
function ascensaoSimQualifier(teams){
  if(teams.length===8) return ascensaoRunBracketAI(shuffle(teams.slice()), BRACKET_DEF);
  const st = initRegionalStandings(teams);
  roundRobinSchedule(teams, true).forEach(rod=>rod.forEach(([a,b])=>{
    const res = decideMatchWinnerWithRounds(a, b, 2);
    registrarResultadoGrupoRegional(st, a, b, res, res.roundsA, res.roundsB);
  }));
  return rankRegionalGroup(st).map(s=>s.team);
}
// Ranking (só times da sub-região) do Open Qualifier dela. Simula se ainda não rolou.
function ascensaoSubRanking(key, regiao, sub, override){
  const c = state.carreira;
  if(!c.qualRank) c.qualRank = {};
  if(!c.qualRank[key]) c.qualRank[key] = {};
  if(!c.qualRank[key][regiao]) c.qualRank[key][regiao] = {};
  const rr = c.qualRank[key][regiao];
  if(override){ rr[sub] = override; return override; }
  if(!rr[sub]){
    const ch = TERRITORY_CHALLENGERS[regiao]||[];
    const inSub = ch.filter(o=>ORG_SUB[o]===sub);
    if(inSub.length<=1) rr[sub] = inSub.slice();
    else {
      const m = c.marketNow && c.marketNow[regiao];
      const own = regiao===c.regiao && c.time && !orgIsPartner(c.time);
      const orgs = ascensaoQualifierField(regiao, sub, own && ORG_SUB[c.time]===sub ? c.time : null, m ? m.transferencias : null);
      const teams = orgs.map(o=> m ? ascensaoTeamForOrg(o, regiao) : buildAscensaoOrgTeam(o, false));
      rr[sub] = ascensaoSimQualifier(teams).map(t=>t.name).filter(o=>ORG_SUB[o]===sub);
    }
  }
  return rr[sub];
}
// ---- SEA (Pacific): qualifiers nacionais -> SEA Qualifier Playoffs ----
function ascensaoSeaFeederTeams(f){ return (ASCENSAO_SEA_FEEDERS[f]||[]).filter(o=>(TERRITORY_CHALLENGERS.PACIFIC||[]).includes(o)); }
// Ranking de um qualifier nacional do SEA (só times dele). Simula se ainda não rolou.
function ascensaoSeaFeederRanking(key, f, override){
  const c = state.carreira;
  ascensaoSubRanking(key, "PACIFIC", "SA"); // garante c.qualRank[key].PACIFIC
  const rr = c.qualRank[key]["PACIFIC"];
  if(override){ rr["F_"+f] = override; return override; }
  if(!rr["F_"+f]){
    const pool = ascensaoSeaFeederTeams(f);
    if(pool.length<=1) rr["F_"+f] = pool.slice();
    else {
      const m = c.marketNow && c.marketNow.PACIFIC;
      const teams = pool.slice(0,8).map(o=> m ? ascensaoTeamForOrg(o, "PACIFIC") : buildAscensaoOrgTeam(o, false));
      rr["F_"+f] = ascensaoSimQualifier(teams).map(t=>t.name);
    }
  }
  return rr["F_"+f];
}
// Os 8 times dos SEA Qualifier Playoffs: 2 convidados + campeões dos qualifiers nacionais.
// Qualifier sem times (ex.: SEA 2) cede a vaga pro próximo colocado dos outros.
function ascensaoSeaPlayoffField(key){
  const field = ascensaoSeaFeederTeams("INV").slice();
  const extras = [];
  Object.keys(ASCENSAO_SEA_FEEDER_SLOTS).forEach(f=>{
    const r = ascensaoSeaFeederRanking(key, f), n = ASCENSAO_SEA_FEEDER_SLOTS[f];
    field.push(...r.slice(0, n)); extras.push(...r.slice(n));
  });
  let i = 0;
  while(field.length<8 && i<extras.length){ if(!field.includes(extras[i])) field.push(extras[i]); i++; }
  return field.slice(0,8);
}
// Classificação dos SEA Qualifier Playoffs. Simula se ainda não rolou.
function ascensaoSeaPlayoff(key, override){
  const c = state.carreira;
  ascensaoSubRanking(key, "PACIFIC", "SA");
  const rr = c.qualRank[key]["PACIFIC"];
  if(override){ rr.seaPO = override; return override; }
  if(!rr.seaPO){
    const field = ascensaoSeaPlayoffField(key);
    const m = c.marketNow && c.marketNow.PACIFIC;
    const teams = field.map(o=> m ? ascensaoTeamForOrg(o, "PACIFIC") : buildAscensaoOrgTeam(o, false));
    rr.seaPO = teams.length>=2 ? ascensaoSimQualifier(teams).map(t=>t.name) : field;
  }
  return rr.seaPO;
}
// Américas no formato do Kickoff 2027: NA #1 e BR #1 entram direto; os campeões de LATAM Norte e Sul
// jogam a LATAM Final (o vencedor entra); NA #2, BR #2 e o perdedor da LATAM Final (LATAM #2) jogam o
// Last Chance Qualifier pela última vaga (os 3 jogam todos contra todos uma vez; o 1º fica com a vaga).
function ascensaoAmericasFormat(regiao){
  if(regiao!=="AMERICAS") return false;
  const ch = TERRITORY_CHALLENGERS[regiao]||[];
  return ["NA","BR","LATAM_N","LATAM_S"].every(s=>ch.filter(o=>ORG_SUB[o]===s).length>=2);
}
// LATAM Final: [vencedor, perdedor]. Simula se ainda não rolou; override grava o resultado ao vivo.
function ascensaoLatamFinal(key, override){
  const c = state.carreira;
  ascensaoSubRanking(key, "AMERICAS", "LATAM_N"); ascensaoSubRanking(key, "AMERICAS", "LATAM_S");
  const rr = c.qualRank[key]["AMERICAS"];
  if(override){ rr.latamFinal = override; return override; }
  if(!rr.latamFinal){
    const pair = [rr.LATAM_N[0], rr.LATAM_S[0]].filter(Boolean);
    if(pair.length<2) rr.latamFinal = pair;
    else {
      const m = c.marketNow && c.marketNow["AMERICAS"];
      const teams = pair.map(o=> m ? ascensaoTeamForOrg(o, "AMERICAS") : buildAscensaoOrgTeam(o, false));
      rr.latamFinal = ascensaoRunBracketAI(shuffle(teams), TWO_TEAM_BRACKET_DEF).map(t=>t.name);
    }
  }
  return rr.latamFinal;
}
// Formato: o campeão de cada sub-região garante uma vaga; os vices (completando 4 times com os
// próximos colocados) disputam as vagas que sobraram numa chave de última chance.
function ascensaoQualifierPlan(key, regiao){
  const ch = TERRITORY_CHALLENGERS[regiao]||[];
  const need = ASCENSAO_TERRITORY_SLOTS - TEAM_REGIONS[regiao].length;
  if(ascensaoAmericasFormat(regiao)){
    const na = ascensaoSubRanking(key, regiao, "NA"), br = ascensaoSubRanking(key, regiao, "BR");
    const lf = ascensaoLatamFinal(key);
    const direct = [na[0], br[0], lf[0]].filter(Boolean);
    const contenders = [na[1], br[1], lf[1]].filter(Boolean);
    return {direct, contenders, lastSlots: Math.max(0, Math.min(need - direct.length, contenders.length))};
  }
  // Formato do Kickoff 2027 (também usado na Cup 1 e na Cup 2):
  //  EMEA: Europa 2, Türkiye 1, MENA 1 (sem Last Chance).
  //  Pacific: Coreia 1, Japão 1, SEA 1; Last Chance de 4 com SEA #2, Sul da Ásia #1 e #2 e Oceania #1.
  //  China: os 2 convidados (Threshold) entram direto; o China National Tournament dá as 2 vagas restantes.
  const slots = ASCENSAO_SUB_SLOTS[regiao] || {};
  const guests = (ASCENSAO_FIXED_GUESTS[regiao]||[]).filter(o=>ch.includes(o));
  const direct = guests.slice();
  Object.keys(slots).forEach(s=>{
    if(regiao==="PACIFIC" && s==="SEA") return; // SEA sai dos SEA Qualifier Playoffs (abaixo)
    if(slots[s]>0 && ch.some(o=>ORG_SUB[o]===s)) direct.push(...ascensaoSubRanking(key, regiao, s).slice(0, slots[s]));
  });
  let contenders = [];
  if(regiao==="PACIFIC"){
    const sea = ascensaoSeaPlayoff(key), sa = ascensaoSubRanking(key, regiao, "SA"), oce = ascensaoSubRanking(key, regiao, "OCE");
    if(sea[0]) direct.push(sea[0]);
    contenders = [sea[1], sa[0], sa[1], oce[0]].filter(Boolean);
  }
  const lastSlots = Math.max(0, Math.min(need - direct.length, contenders.length));
  return {direct, contenders, lastSlots};
}
// As 4 vagas abertas de um território num evento (simula tudo da IA se ainda não rolou).
// lastResult: ordem final da chave de última chance quando o jogador jogou ao vivo.
function ascensaoQualifiersFor(key, regiao, lastResult){
  const c = state.carreira;
  if(!c.qualifiers) c.qualifiers = {};
  if(!c.qualifiers[key]) c.qualifiers[key] = {};
  if(lastResult || !c.qualifiers[key][regiao]){
    const m = c.marketNow && c.marketNow[regiao];
    const ch = TERRITORY_CHALLENGERS[regiao]||[];
    const need = ASCENSAO_TERRITORY_SLOTS - TEAM_REGIONS[regiao].length;
    const plan = ascensaoQualifierPlan(key, regiao);
    let res = plan.direct.slice();
    if(plan.lastSlots>0){
      let order = lastResult;
      if(!order){
        if(plan.contenders.length<=plan.lastSlots) order = plan.contenders;
        else {
          const teams = plan.contenders.map(o=> m ? ascensaoTeamForOrg(o, regiao) : buildAscensaoOrgTeam(o, false));
          order = teams.length===4 ? ascensaoRunBracketAI(shuffle(teams), FOUR_TEAM_BRACKET_DEF).map(t=>t.name)
            : ascensaoSimQualifier(teams).map(t=>t.name);
        }
      }
      res.push(...order.slice(0, plan.lastSlots));
    }
    if(res.length<need) res.push(...ascensaoWeightedPick(ch.filter(o=>!res.includes(o)), m ? m.transferencias : null, need-res.length));
    res = res.slice(0, need);
    const own = regiao===c.regiao && c.time && !orgIsPartner(c.time);
    // Pacific tem poucos não parceiros: o time do jogador entra direto no evento.
    if(own && ch.length<8 && !res.includes(c.time)) res = [...res.slice(0, res.length-1), c.time];
    c.qualifiers[key][regiao] = res;
  }
  return c.qualifiers[key][regiao];
}
function ascensaoTerritoryField(regiao, key){
  return [...TEAM_REGIONS[regiao], ...ascensaoQualifiersFor(key, regiao)];
}
function setupAscensaoQualifierStage(key){
  const c = state.carreira;
  state.difficulty = "ascensao";
  state.screen = "match";
  if(key==="kickoff") state.journey = [];
  state.journeyStageStart = state.journey.length;
  if(!state.campaignRecords || (key==="kickoff" && c.temporada===1)){
    state.campaignRecords = {singleMap:{kills:RECORDS.singleMap,holder:"aspas"}, md3:{kills:RECORDS.md3,holder:"aspas"}, md5:{kills:RECORDS.md5,holder:"marteen"}};
  }
  const playerOrgTeam = ascensaoBuildPlayerTeam();
  state.roster = playerOrgTeam.roster; state.teamName = c.time; state.headCoach = playerOrgTeam.coach; state.assistantCoach = playerOrgTeam.ac || null;
  state.campaignStats = { us: state.roster.map((p,i)=>({name:p.name, role:SLOT_ORDER[i], isCharacter:p.isCharacter, country:p.country, k:0, d:0, a:0})) };
  const m = c.marketNow[c.regiao];
  c.qualifierSub = ORG_SUB[c.time];
  c.qualifierFeeder = null;
  if(c.regiao==="PACIFIC" && ORG_FEEDER[c.time]){
    const f = ORG_FEEDER[c.time];
    if(f==="INV" || ascensaoSeaFeederTeams(f).length<2){
      // convidado (ou qualifier nacional sem rivais): vai direto pros SEA Qualifier Playoffs
      return setupAscensaoQualifierSPStage(key);
    }
    c.qualifierFeeder = f;
    const pool = ascensaoSeaFeederTeams(f).filter(o=>o!==c.time);
    c.qualifierOrgs = [c.time, ...ascensaoWeightedPick(pool, m.transferencias, Math.min(7, pool.length))];
  } else
  c.qualifierOrgs = ascensaoQualifierField(c.regiao, c.qualifierSub, c.time, m.transferencias);
  const others = c.qualifierOrgs.filter(o=>o!==c.time).map(o=>ascensaoTeamForOrg(o, c.regiao));
  state.tournament = {stage:"groups_skip", playerTeam:playerOrgTeam, ascensaoPhase:"qualifier", ascensaoStageKey:key};
  buildPlayoffBracketSeeded(shuffle([playerOrgTeam, ...others]), BRACKET_DEF);
  advanceTournament();
}
// Resultado do 1º qualifier ao vivo: "yes" (campeão da sub-região), "lc" (vai pra última chance) ou "no".
function ascensaoFinishQualifier(key, endInfo){
  const c = state.carreira;
  const teams = c.qualifierOrgs.map(o=> o===c.time ? ascensaoBuildPlayerTeam() : ascensaoTeamForOrg(o, c.regiao));
  const ranking = ascensaoSimQualifier(teams).map(t=>t.name).filter(n=>n!==c.time);
  ranking.splice(Math.min(ascensaoPlacementIndex(endInfo), ranking.length), 0, c.time);
  if(c.qualifierFeeder){
    // qualifier nacional do SEA: os primeiros vão pros SEA Qualifier Playoffs
    ascensaoSeaFeederRanking(key, c.qualifierFeeder, ranking);
    const n = ASCENSAO_SEA_FEEDER_SLOTS[c.qualifierFeeder]||1;
    if(ranking.slice(0, n).includes(c.time)) return "sp";
    ascensaoQualifiersFor(key, c.regiao);
    return "no";
  }
  ascensaoSubRanking(key, c.regiao, c.qualifierSub, ranking.filter(o=>ORG_SUB[o]===c.qualifierSub));
  // Campeão de LATAM Norte ou Sul nas Américas: joga a LATAM Final ao vivo.
  if(ascensaoAmericasFormat(c.regiao) && (c.qualifierSub==="LATAM_N" || c.qualifierSub==="LATAM_S") && ranking[0]===c.time){
    const other = ascensaoSubRanking(key, c.regiao, c.qualifierSub==="LATAM_N" ? "LATAM_S" : "LATAM_N")[0];
    if(other){ c.qualifierLF = [c.time, other]; return "lf"; }
  }
  const plan = ascensaoQualifierPlan(key, c.regiao);
  if(plan.direct.includes(c.time)){ ascensaoQualifiersFor(key, c.regiao); return "yes"; }
  if(plan.lastSlots>0 && plan.contenders.length>plan.lastSlots && plan.contenders.includes(c.time)){
    c.qualifierLC = plan.contenders.slice();
    return "lc";
  }
  ascensaoQualifiersFor(key, c.regiao);
  return ascensaoQualifiersFor(key, c.regiao).includes(c.time) ? "yes" : "no";
}
// Chave de última chance (4 vices/próximos colocados disputam as vagas que sobraram).
function setupAscensaoQualifierLCStage(key){
  const c = state.carreira;
  state.difficulty = "ascensao";
  state.screen = "match";
  state.journeyStageStart = state.journey.length;
  const playerOrgTeam = ascensaoBuildPlayerTeam();
  state.roster = playerOrgTeam.roster; state.teamName = c.time; state.headCoach = playerOrgTeam.coach; state.assistantCoach = playerOrgTeam.ac || null;
  state.campaignStats = { us: state.roster.map((p,i)=>({name:p.name, role:SLOT_ORDER[i], isCharacter:p.isCharacter, country:p.country, k:0, d:0, a:0})) };
  const others = c.qualifierLC.filter(o=>o!==c.time).map(o=>ascensaoTeamForOrg(o, c.regiao));
  if(others.length===2){
    // Last Chance de 3 times (Américas): grupo único, todos contra todos uma vez (MD3); o 1º leva a vaga.
    playerOrgTeam.isPlayer = true;
    const grupo = shuffle([playerOrgTeam, ...others]);
    state.tournament = {
      stage:"regionalGroups", playerTeam:playerOrgTeam, singleGroup:true,
      regionalFormat:{groupSize:3, qualifiersPerGroup:1, single:true},
      myGroupLetter:"A", ascensaoPhase:"qualifierLC", ascensaoStageKey:key,
      regionalGroups:{
        myGroup:{ teams:grupo, schedule:roundRobinSchedule(grupo, true), roundIdx:0, matchIdxInRound:0, standings:initRegionalStandings(grupo), pending:null },
        otherGroup:{ teams:[] },
      },
      bracket:null,
    };
    advanceRegionalGroups();
    return;
  }
  state.tournament = {stage:"groups_skip", playerTeam:playerOrgTeam, ascensaoPhase:"qualifierLC", ascensaoStageKey:key};
  buildPlayoffBracketSeeded(shuffle([playerOrgTeam, ...others]), FOUR_TEAM_BRACKET_DEF);
  advanceTournament();
}
function ascensaoFinishQualifierLC(key, endInfo){
  const c = state.carreira;
  const plan = ascensaoQualifierPlan(key, c.regiao);
  const tr = state.tournament;
  let order;
  if(tr && tr.singleGroup && tr.regionalGroups.myGroup.finalRanking){
    order = tr.regionalGroups.myGroup.finalRanking.map(s=>s.team.isPlayer ? c.time : s.team.name);
  } else {
    const teams = c.qualifierLC.map(o=> o===c.time ? ascensaoBuildPlayerTeam() : ascensaoTeamForOrg(o, c.regiao));
    order = ascensaoRunBracketAI(shuffle(teams), FOUR_TEAM_BRACKET_DEF).map(t=>t.name).filter(n=>n!==c.time);
    order.splice(Math.min(ascensaoPlacementIndex(endInfo), order.length), 0, c.time);
  }
  return ascensaoQualifiersFor(key, c.regiao, order).includes(c.time);
}

// LATAM Final ao vivo (Américas): campeão de LATAM Norte contra campeão de LATAM Sul.
function setupAscensaoQualifierLFStage(key){
  const c = state.carreira;
  state.difficulty = "ascensao";
  state.screen = "match";
  state.journeyStageStart = state.journey.length;
  const playerOrgTeam = ascensaoBuildPlayerTeam();
  state.roster = playerOrgTeam.roster; state.teamName = c.time; state.headCoach = playerOrgTeam.coach; state.assistantCoach = playerOrgTeam.ac || null;
  state.campaignStats = { us: state.roster.map((p,i)=>({name:p.name, role:SLOT_ORDER[i], isCharacter:p.isCharacter, country:p.country, k:0, d:0, a:0})) };
  const others = c.qualifierLF.filter(o=>o!==c.time).map(o=>ascensaoTeamForOrg(o, c.regiao));
  state.tournament = {stage:"groups_skip", playerTeam:playerOrgTeam, ascensaoPhase:"qualifierLF", ascensaoStageKey:key};
  buildPlayoffBracketSeeded([playerOrgTeam, ...others], TWO_TEAM_BRACKET_DEF);
  advanceTournament();
}
// Resultado da LATAM Final: "yes" (vaga no evento) ou "lc" (LATAM #2, vai pro Last Chance).
function ascensaoFinishQualifierLF(key, endInfo){
  const c = state.carreira;
  const other = c.qualifierLF.find(o=>o!==c.time);
  const won = endInfo.type==="champion";
  ascensaoLatamFinal(key, won ? [c.time, other] : [other, c.time]);
  const plan = ascensaoQualifierPlan(key, c.regiao);
  if(plan.direct.includes(c.time)){ ascensaoQualifiersFor(key, c.regiao); return "yes"; }
  if(plan.lastSlots>0 && plan.contenders.length>plan.lastSlots && plan.contenders.includes(c.time)){
    c.qualifierLC = plan.contenders.slice();
    return "lc";
  }
  return ascensaoQualifiersFor(key, c.regiao).includes(c.time) ? "yes" : "no";
}

// SEA Qualifier Playoffs ao vivo (8 times, mesma chave do qualifier).
function setupAscensaoQualifierSPStage(key){
  const c = state.carreira;
  state.difficulty = "ascensao";
  state.screen = "match";
  state.journeyStageStart = state.journey.length;
  const playerOrgTeam = ascensaoBuildPlayerTeam();
  state.roster = playerOrgTeam.roster; state.teamName = c.time; state.headCoach = playerOrgTeam.coach; state.assistantCoach = playerOrgTeam.ac || null;
  state.campaignStats = { us: state.roster.map((p,i)=>({name:p.name, role:SLOT_ORDER[i], isCharacter:p.isCharacter, country:p.country, k:0, d:0, a:0})) };
  let field = ascensaoSeaPlayoffField(key);
  if(!field.includes(c.time)) field = [...field.slice(0,7), c.time];
  c.qualifierSP = field;
  const others = field.filter(o=>o!==c.time).map(o=>ascensaoTeamForOrg(o, c.regiao));
  state.tournament = {stage:"groups_skip", playerTeam:playerOrgTeam, ascensaoPhase:"qualifierSP", ascensaoStageKey:key};
  buildPlayoffBracketSeeded(shuffle([playerOrgTeam, ...others]), others.length===7 ? BRACKET_DEF : FOUR_TEAM_BRACKET_DEF);
  advanceTournament();
}
// Resultado dos SEA Qualifier Playoffs: "yes" (1º, vaga no evento), "lc" (2º, Last Chance) ou "no".
function ascensaoFinishQualifierSP(key, endInfo){
  const c = state.carreira;
  const teams = c.qualifierSP.map(o=> o===c.time ? ascensaoBuildPlayerTeam() : ascensaoTeamForOrg(o, c.regiao));
  const ranking = ascensaoSimQualifier(teams).map(t=>t.name).filter(n=>n!==c.time);
  ranking.splice(Math.min(ascensaoPlacementIndex(endInfo), ranking.length), 0, c.time);
  ascensaoSeaPlayoff(key, ranking);
  const plan = ascensaoQualifierPlan(key, c.regiao);
  if(plan.direct.includes(c.time)){ ascensaoQualifiersFor(key, c.regiao); return "yes"; }
  if(plan.lastSlots>0 && plan.contenders.includes(c.time)){ c.qualifierLC = plan.contenders.slice(); return "lc"; }
  ascensaoQualifiersFor(key, c.regiao);
  return "no";
}
