/* ==========================================================
   render-core.js — Temas, render principal e barra superior
   ========================================================== */

/* ---------------- RENDER ---------------- */
const THEMES = {
  // Padrão Zart (todos os modos): azul meia-noite, azul-escuro e preto
  classico:{ "--crimson":"#A9B8FF", "--crimson-dim":"#2A3480", "--brand":"#191970", "--brand-line":"#5566E0", "--bg-deep":"#03040A", "--text":"#F1F3FB", "--muted":"#A3ABD6", "--glow-a":"#191970", "--glow-b":"#0B1440" },
  // Selva mantém um toque vermelho só no destaque, com contraste AA garantido
  selva:{ "--crimson":"#FF9AA6", "--crimson-dim":"#3D0812", "--brand":"#191970", "--brand-line":"#C2394E", "--bg-deep":"#05030A", "--text":"#F1F3FB", "--muted":"#A3ABD6", "--glow-a":"#2A0A18", "--glow-b":"#0B1440" }
};
// Cor principal de cada país (baseada na bandeira) — usada pra tematizar a Copa do Mundo de
// acordo com a Seleção escolhida.
const COUNTRY_THEME_COLOR = {
  US:"#3C3B6E", BR:"#009C3B", AR:"#75AADB", KR:"#003478", CN:"#DE2910", CA:"#FF0000",
  TR:"#E30A17", MA:"#C1272D", LT:"#006A44", FI:"#003580", SE:"#006AA7", RU:"#0039A6",
  PL:"#DC143C", UA:"#0057B7", GB:"#012169", VN:"#DA251D", PH:"#0038A8", SG:"#EF3340",
  ID:"#FF0000", FR:"#0055A4", LV:"#9E3039", CZ:"#11457E", BE:"#FDDA24", EE:"#0072CE", MD:"#003DA5",
  CL:"#D52B1E", MY:"#010066", DK:"#C60C30", NL:"#AE1C28", TH:"#A51931",
};
function darkenHex(hex, factor){
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  return "#" + [clamp(r*factor), clamp(g*factor), clamp(b*factor)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
// Contraste WCAG entre duas cores (#rrggbb).
function hexLum(hex){
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4))
    .reduce((s,c,i)=>s+c*[0.2126,0.7152,0.0722][i],0);
}
function contrastRatio(a,b){ const x=hexLum(a), y=hexLum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
// Clareia a cor (misturando com branco) até ter contraste mínimo com o fundo mais claro dos painéis.
function accessibleAccent(hex, bg, min){
  let r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  const toHex = ()=>"#"+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
  for(let i=0;i<40 && contrastRatio(toHex(), bg)<min;i++){ r+=(255-r)*0.12; g+=(255-g)*0.12; b+=(255-b)*0.12; }
  return toHex();
}
// Tema da Copa: a cor do país só entra como detalhe (destaque e borda), sempre com contraste AA.
function themeVarsFromColor(hex){
  return { "--crimson":accessibleAccent(hex,"#17246A",4.5), "--crimson-dim":darkenHex(hex,0.4), "--brand":"#191970",
    "--brand-line":accessibleAccent(hex,"#0B1440",3), "--bg-deep":"#03040A",
    "--text":"#F1F3FB", "--muted":"#A3ABD6", "--glow-a":darkenHex(hex,0.35), "--glow-b":"#0B1440" };
}
// Descobre a cor de tema certa pra Copa do Mundo — usa o país da carreira no Ascensão, ou o
// país por trás da Seleção escolhida no Modo Copa isolado.
function copaThemeColor(){
  if(state.difficulty==="ascensao" && state.carreira && state.carreira.nacionalidade){
    return COUNTRY_THEME_COLOR[state.carreira.nacionalidade];
  }
  if(state.selecao){
    const codigo = Object.entries(WC_COUNTRY_TO_SELECAO).find(([c,sel])=>sel===state.selecao);
    if(codigo) return COUNTRY_THEME_COLOR[codigo[0]];
  }
  return null;
}
function applyTheme(){
  let vars;
  const emCopaAscensao = state.difficulty==="ascensao" && state.tournament && state.tournament.ascensaoPhase==="worldcup";
  const emSelva = state.difficulty==="selva" || (state.difficulty==="regional" && state.regionalSelva) || state.screen==="selvaModeSelect";
  if(state.difficulty==="copa" || emCopaAscensao){
    const cor = copaThemeColor();
    vars = cor ? themeVarsFromColor(cor) : THEMES.classico;
  } else if(emSelva){
    vars = THEMES.selva;
  } else {
    vars = THEMES[state.difficulty] || THEMES.classico;
  }
  const root = document.documentElement;
  Object.keys(vars).forEach(k => root.style.setProperty(k, vars[k]));
}

// Reseta tudo e volta pra tela inicial, mantendo só o idioma escolhido.
function resetToIntro(){
  const keepLang = state.lang;
  state = {screen:"intro",lang:keepLang,campaignHistoryList:[],difficulty:null,teamName:null,selecao:null,carreira:null,regionalRegiao:null,regionalSelva:false,headCoach:null,coachOptions:[],remainingCoaches:[],pool:[],poolSource:[],roster:[],pendingSlotChoice:false,skipsUsed:0,currentCandidate:null,currentCandidates:[],confirmingCandidate:null,matchScore:{us:0,them:0},roundLog:[],mapsToWin:2,mapsUs:0,mapsThem:0,mapHistory:[],matchStats:{us:[],them:[]},seriesStats:{us:[],them:[]},campaignStats:null,journey:[],campaignRecords:{singleMap:{kills:47,holder:"aspas"}, md3:{kills:82,holder:"aspas"}, md5:{kills:126,holder:"marteen"}},tournament:null,endInfo:null};
}

let lastRenderedScreen = null;
function render(){
  applyTheme();
  if(state.screen==="ascensaoSeason") ascensaoSaveCareer();
  else if(state.screen==="ascensaoFinal" && ascensaoSaveMeta) ascensaoClearSave();
  const app = document.getElementById("app");
  app.innerHTML = topbarHTML() + screenHTML();
  // Toda tela precisa de um título principal (h1) pra leitores de tela; se a tela não tem um
  // visível, entra um invisível com o nome da fase.
  if(!app.querySelector("h1")){
    const tag = app.querySelector(".phase-tag");
    const txt = (tag && tag.textContent.trim()) || "VALX";
    const top = app.querySelector(".topbar");
    if(top) top.insertAdjacentHTML("afterend", `<h1 class="sr-only">VALX — ${txt}</h1>`);
  }
  attachHandlers();
  if(typeof updateFooter==="function") updateFooter();
  document.documentElement.lang = state.lang==="en" ? "en" : state.lang==="es" ? "es" : "pt-BR";
  if(state.screen !== lastRenderedScreen){
    window.scrollTo(0,0);
    lastRenderedScreen = state.screen;
  }
  if(typeof a11yAfterRender==="function") a11yAfterRender();
}

function topbarHTML(){
  const tags = {intro:t("phase_intro"), rules:t("phase_rules"), history:t("historyTitle"), creator:t("creatorTitle"), teamselect:t("phase_teamselect"), coachselect:t("phase_coachselect"), draft:t("phase_draft"), match:t("phase_match"), end:t("phase_end")};
  const langs = [["pt","PT"],["en","EN"],["es","ES"]];
  const langBtns = langs.map(([code,label])=>`<button class="lang-btn ${state.lang===code?'active':''}" data-lang="${code}">${label}</button>`).join("");
  return `
  <div class="topbar">
    <button type="button" class="brand" id="brand-home-btn" aria-label="${LX("Zart Jogos — voltar ao início","Zart Jogos — back to home","Zart Jogos — volver al inicio")}">
      <svg class="brand-crown" viewBox="0 0 64 50" aria-hidden="true" focusable="false">
        <path d="M9 41 L9 15 L21 25 L32 6 L43 25 L55 15 L55 41 Z" fill="currentColor"/>
        <rect x="9" y="43" width="46" height="6" rx="2" fill="currentColor"/>
        <circle cx="9" cy="13" r="4" fill="currentColor"/><circle cx="32" cy="4.5" r="4" fill="currentColor"/><circle cx="55" cy="13" r="4" fill="currentColor"/>
      </svg>
      <span class="brand-name">ZART</span>
      <span class="brand-area">Jogos</span>
    </button>
    <div class="topbar-right">
      <div class="lang-switch">${langBtns}</div>
      <div class="phase-tag">${tags[state.screen]||""}</div>
    </div>
  </div>`;
}

function screenHTML(){
  if(state.screen==="intro") return introHTML();
  if(state.screen==="rules") return rulesHTML();
  if(state.screen==="changelog") return changelogHTML();
  if(state.screen==="legal") return legalHTML();
  if(state.screen && state.screen.startsWith("leilao")) return leilaoScreenHTML();
  if(state.screen==="history") return historyHTML();
  if(state.screen==="creator") return creatorHTML();
  if(state.screen==="teamselect") return teamSelectHTML();
  if(state.screen==="selecaoselect") return selecaoSelectHTML();
  if(state.screen==="regionalSelect") return regionalSelectHTML();
  if(state.screen==="selvaModeSelect") return selvaModeSelectHTML();
  if(state.screen==="regionalTeamSelect") return regionalTeamSelectHTML();
  if(state.screen==="ascensaoCreate") return ascensaoCreateHTML();
  if(state.screen==="ascensaoReveal") return ascensaoRevealHTML();
  if(state.screen==="ascensaoSeason") return ascensaoSeasonHTML();
  if(state.screen==="ascensaoStageSummary") return ascensaoStageSummaryHTML();
  if(state.screen==="ascensaoOffer") return ascensaoOfferHTML();
  if(state.screen==="ascensaoRoleSwitch") return ascensaoRoleSwitchHTML();
  if(state.screen==="ascensaoFinal") return ascensaoFinalHTML();
  if(state.screen==="coachselect") return coachSelectHTML();
  if(state.screen==="draft") return draftHTML();
  if(state.screen==="match" && state.tournament && state.tournament.stage==="regionalStandings") return regionalStandingsHTML();
  if(state.screen==="match") return matchHTML();
  if(state.screen==="end") return endHTML();
  return "";
}
