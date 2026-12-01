/* ==========================================================
   orgs.js — Organizações, territórios parceiros/não parceiros e sub-regiões
   ========================================================== */

const POOL_MAP = new Map(); POOL.forEach(p=>{ const k=p.name.toLowerCase(); if(!POOL_MAP.has(k)) POOL_MAP.set(k,p); });
function poolGet(n){ return n ? POOL_MAP.get(String(n).toLowerCase()) : undefined; }

// 16 organizações parceiras do VCT 2027 (4 de cada território) — uma é escolhida pelo jogador,
// as outras 15 viram adversárias no Mundial.
const TEAM_NAMES = [
  {name:"100 Thieves",        rating:91},
  {name:"G2 Esports",         rating:97},
  {name:"Leviatán Esports",   rating:92},
  {name:"Sentinels",          rating:90},
  {name:"Team Vitality",      rating:95},
  {name:"FNATIC",             rating:95},
  {name:"Team Liquid",        rating:90},
  {name:"Team Heretics",      rating:94},
  {name:"Paper Rex",          rating:99},
  {name:"T1",                 rating:93},
  {name:"Gen.G",              rating:92},
  {name:"Rex Regum Qeon",     rating:90},
  {name:"EDward Gaming",      rating:94},
  {name:"TYLOO",              rating:90},
  {name:"All Gamers",         rating:88},
  {name:"Trace Esports",      rating:89},
];

// Organização dos times por região — dado guardado pra uso futuro, NÃO está conectado a
// nenhuma tela ou lógica do jogo ainda (o jogo continua usando só o TEAM_NAMES acima, com
// as 16 organizações de sempre). Só 6 desses times já existem no TEAM_NAMES hoje; os outros
// 50 são times novos que ainda não têm elenco nem entram no draft/torneio.
const TEAM_REGIONS = {
  "AMERICAS": ["Sentinels", "100 Thieves", "G2 Esports", "NRG", "LOUD", "MIBR", "KRÜ Visa", "Leviatán Esports"],
  "EMEA": ["Team Vitality", "FNATIC", "Team Liquid", "Team Heretics", "Karmine Corp", "Gentle Mates", "FUT Esports", "BBL Esports"],
  "PACIFIC": ["Paper Rex", "T1", "Gen.G", "Rex Regum Qeon", "ZETA DIVISION", "FULL SENSE", "Crazy Raccoon", "GAM Esports"],
  "CN": ["EDward Gaming", "Bilibili Gaming", "TYLOO", "JD Gaming", "All Gamers", "Trace Esports", "Xi Lai Gaming", "Weibo Gaming"],
};
// Times não parceiros (Challengers/Game Changers): entram no Kickoff/Cups via qualifier.
const TERRITORY_CHALLENGERS = {
  "AMERICAS": ["Shopify Rebellion", "Cloud9", "ENVY", "Shopify Rebellion Gold", "FlyQuest", "Masterclass", "Arashi", "2GAME Esports", "PxS' team", "Winthrop University", "9z", "Untamable Beasts", "Team Solid", "Yellow Dragon Gaming", "Evictix", "OAFS", "Wildcard", "YFP", "QoR Gaming", "Fluxo W7M", "Next", "ELEVATE", "University War", "LEONES", "FUEGO", "Chivas Esports", "Contra", "EL LEGADO", "counterfeit", "TIME DO B3M", "SÓ TEM VELHO", "Rejects", "BRASIL2002", "NXG", "X-MEN", "0 intelecto", "ARRANCA DREAMS", "Mafiosos", "Master Bank", "505", "Old School Krew", "Squirtle Rangers", "STREAMER ARENA", "ARG.MIX", "fracasados ny", "MALAJUNTA", "TRAMITE", "SaD Esports", "Xora Esports", "Maryville University"],
  "EMEA": ["R8 Esports", "Barça eSports", "Mandatory", "Team Stallions", "Beşiktaş Esports", "UCAM Esports", "Aurora Gaming", "F9 EICAR", "NAVI Junior", "WIP Esports", "Joblife", "NKVT", "Eternal Fire", "Galatasaray Esports", "Eintracht Frankfurt", "Misa Esports", "Trigon Titans", "No Org No Problem", "Mix My Miks", "Gamax Esports", "MIR", "GIANTX", "Enterprise Esports", "xXxMasterProMegaTeamxXx", "Pixel Lumina", "CGN Esports", "La Masia", "PCIFIC Esports", "Fire Flux Esports", "team apanthe"],
  "PACIFIC": ["VARREL", "Murash Gaming", "Alter Ego × Kertanegara", "BOOM Team Secret", "QT DIG", "Nongshim RedForce", "Revenant XSpark", "Kryon Esports", "GodLike Esports", "MeatZn", "Bonkers", "Fancy United Esports", "Da Nang GrandStand", "Học Viện 96", "Saigon Phantom", "Shang", "AX ESPORTS", "Original Gaming", "Chiiwa Gang", "Fourdaboy", "Xipto Esports", "GODX", "MF TEAM", "theodore", "OverPowered Youths", "Salamander", "Young", "Frankie's Friends", "Maxxing", "Jade Lions", "MC3D Esports", "MIO AHP", "Vegetable Coconut Tree", "Fortune Puwa", "Oasis Gaming", "ZEXAR ESPORTS", "GOC Esports", "SIGN Esports", "RANKERS", "Trigger Point Esports", "TROOPERS", "Finishers", "KIWOOM DRX", "ToBe Gaming", "30 Attack", "Not Outdone Anywhere", "For You", "Dplus Esports", "DetonatioN FocusMe", "REJECT", "FENNEL", "LFT", "SCARZ", "amenochihare", "Sharper Esports"],
  "CN": ["A Team", "Victory No Limits Gaming", "KeepBest Gaming", "Second E-sport Club", "Any Questions Gaming", "Young Gaming", "FunPlus Phoenix", "Unsettled Resentment", "DMY", "WLH", "XXX", "Happy Vegetable Gaming", "JXG", "SAN", "ZOP", "NJB", "MXG", "ZGT", "Dragon Ranger Gaming", "Nova Esports"],
};
function territoryAllOrgs(r){ return [...(TEAM_REGIONS[r]||[]), ...(TERRITORY_CHALLENGERS[r]||[])]; }
const ORG_TERRITORY = {};
Object.keys(TEAM_REGIONS).forEach(r=>territoryAllOrgs(r).forEach(o=>{ ORG_TERRITORY[o]=r; }));
function orgIsPartner(org){ const r=ORG_TERRITORY[org]; return !!(r && TEAM_REGIONS[r].includes(org)); }
// Sub-regiões (circuitos de Open Qualifier) de cada território: o campeão de cada uma garante 1 vaga e os vices disputam as que sobram.
const ASCENSAO_FIXED_GUESTS = { CN:["Dragon Ranger Gaming","Nova Esports"] };
// SEA (Pacific): cada time vem de um qualifier nacional. Os campeões (Tailândia: os 2 qualifiers) e os
// 2 convidados formam os SEA Qualifier Playoffs (8 times): 1º vai pro evento, 2º pro Last Chance.
const ASCENSAO_SEA_FEEDERS = {
  INV:["BOOM Team Secret","Sharper Esports"],
  VN:["Fancy United Esports","Da Nang GrandStand","Học Viện 96","Saigon Phantom","Shang","AX ESPORTS","Original Gaming","Chiiwa Gang"],
  TH:["Fourdaboy","Xipto Esports","GODX","MF TEAM","theodore","OverPowered Youths","Salamander","Young"],
  SEA1:["Frankie's Friends","Maxxing","Jade Lions","MC3D Esports","MIO AHP","Vegetable Coconut Tree","Fortune Puwa","Oasis Gaming"],
  SEA2:[],
  ID:["Alter Ego × Kertanegara"],
};
const ASCENSAO_SEA_FEEDER_SLOTS = {VN:1, TH:2, SEA1:1, SEA2:1, ID:1};
const ORG_FEEDER = {};
Object.keys(ASCENSAO_SEA_FEEDERS).forEach(f=>ASCENSAO_SEA_FEEDERS[f].forEach(o=>{ ORG_FEEDER[o]=f; }));
const ASCENSAO_SUB_SLOTS = {
  AMERICAS:{NA:1, BR:1, LATAM_N:1, LATAM_S:1},
  EMEA:{EU:2, TR:1, MENA:1},
  PACIFIC:{KR:1, JP:1, SEA:1, SA:0, OCE:0},
  CN:{CN:2},
};
const ORG_SUB = {};
(function(){
  const m = {
    BR:["LOUD","MIBR","Team Solid","BRASIL2002","ARRANCA DREAMS","Mafiosos","Fluxo W7M","Next","ELEVATE","TIME DO B3M","SÓ TEM VELHO","0 intelecto","Master Bank"],
    NA:["Sentinels","100 Thieves","G2 Esports","NRG","Shopify Rebellion","Cloud9","2GAME Esports","Untamable Beasts","Evictix","OAFS","PxS' team","counterfeit","Rejects","NXG","X-MEN","ENVY","Shopify Rebellion Gold","YFP","SaD Esports","QoR Gaming","FlyQuest","Masterclass","Winthrop University","Xora Esports","Wildcard","Maryville University","Yellow Dragon Gaming"],
    LATAM_N:["LEONES","FUEGO","Chivas Esports","Contra","Old School Krew","505","Squirtle Rangers","STREAMER ARENA"],
    LATAM_S:["KRÜ Visa","Leviatán Esports","9z","Arashi","EL LEGADO","University War","ARG.MIX","fracasados ny","MALAJUNTA","TRAMITE"],
    EU:["Team Vitality","FNATIC","Team Liquid","Team Heretics","Karmine Corp","Gentle Mates","Barça eSports","Mandatory","UCAM Esports","F9 EICAR","NAVI Junior","WIP Esports","Joblife","NKVT","Eintracht Frankfurt","Aurora Gaming","MIR","GIANTX","Enterprise Esports","xXxMasterProMegaTeamxXx","Pixel Lumina","CGN Esports","La Masia"],
    TR:["FUT Esports","BBL Esports","R8 Esports","Beşiktaş Esports","Eternal Fire","Galatasaray Esports","Misa Esports","Trigon Titans","PCIFIC Esports","Fire Flux Esports","team apanthe"],
    MENA:["Team Stallions","No Org No Problem","Mix My Miks","Gamax Esports"],
    SA:["GodLike Esports","Revenant XSpark","Kryon Esports","ZEXAR ESPORTS","GOC Esports","SIGN Esports","RANKERS","Trigger Point Esports"],
    OCE:["MeatZn","TROOPERS","Finishers","Bonkers"],
    CN:["Dragon Ranger Gaming","Unsettled Resentment","Any Questions Gaming","Victory No Limits Gaming"],
    KR:["T1","Gen.G","Nongshim RedForce","30 Attack","Not Outdone Anywhere","For You","VARREL","Dplus Esports","KIWOOM DRX","ToBe Gaming"],
    JP:["ZETA DIVISION","Crazy Raccoon","QT DIG","FENNEL","LFT","SCARZ","amenochihare","DetonatioN FocusMe","Murash Gaming","REJECT"],
    SEA:["Paper Rex","Rex Regum Qeon","FULL SENSE","GAM Esports","Fancy United Esports","Da Nang GrandStand","Học Viện 96","Saigon Phantom","Shang","AX ESPORTS","Original Gaming","Chiiwa Gang","Fourdaboy","Xipto Esports","GODX","MF TEAM","theodore","OverPowered Youths","Salamander","Young","Frankie's Friends","Maxxing","Jade Lions","MC3D Esports","MIO AHP","Vegetable Coconut Tree","Fortune Puwa","Oasis Gaming","BOOM Team Secret","Sharper Esports","Alter Ego × Kertanegara"],
  };
  Object.entries(m).forEach(([s,l])=>l.forEach(o=>{ ORG_SUB[o]=s; }));
  territoryAllOrgs("CN").forEach(o=>{ ORG_SUB[o]="CN"; });
  // Convidados da China (Threshold 2026): entram direto no Kickoff e nas Cups, sem jogar o qualifier.
  ASCENSAO_FIXED_GUESTS.CN.forEach(o=>{ ORG_SUB[o]="CN_VIS"; });
})();
function subLabel(s){
  return ({BR:"Brasil", LATAM_N:L3("LATAM Norte","LATAM North","LATAM Norte"), LATAM_S:L3("LATAM Sul","LATAM South","LATAM Sur"), NA:"NA", EU:L3("Europa","Europe","Europa"), TR:L3("Turquia","Türkiye","Turquía"), MENA:"MENA", SA:L3("Sul da Ásia","South Asia","Sur de Asia"), OCE:"Oceania", CN_VIS:L3("Convidados","Guests","Invitados"), KR:L3("Coreia","Korea","Corea"), JP:L3("Japão","Japan","Japón"), SEA:L3("Sudeste Asiático","Southeast Asia","Sudeste Asiático"), CN:"China"})[s] || s;
}
// Alguns nomes em TEAM_REGIONS já existem em TEAM_NAMES com grafia um pouco diferente —
// esse mapa aproveita o rating de quem já existe em vez de recalcular do zero.
const TEAM_REGION_NAME_ALIASES = {
  "Sentinels":"SENTINELS", "OpTic":"OPTIC", "100 Thieves":"100T",
  "Leviatán":"LEVIATAN", "KRÜ":"KRU", "Paper Rex":"PAPER REX",
  "Team Liquid":"LIQUID", "Team Heretics":"HERETICS",
};
// Times novos que ainda não têm elenco de verdade cadastrado usam essa força padrão.
const TEAM_REGION_DEFAULT_RATING = 85;
function teamRegionRating(name){
  const officialName = TEAM_REGION_NAME_ALIASES[name] || name;
  const found = TEAM_NAMES.find(t=>t.name===officialName);
  return found ? found.rating : TEAM_REGION_DEFAULT_RATING;
}
