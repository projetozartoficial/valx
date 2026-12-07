/* ==========================================================
   screens-ascensao.js — Telas do Rumo à Ascensão
   ========================================================== */

// Cartão do jogador: overall, atributos, fama, química e contrato.
function ascensaoPlayerCardHTML(opts){
  opts = opts || {};
  const c = state.carreira;
  if(!c || !c.atributos) return "";
  const ovr = ascensaoAttrOverall(c);
  const barras = ASC_ATTRS.map(k=>{
    const v = Math.round(c.atributos[k]);
    const foco = c.treinoFoco===k;
    return `<div class="asc-attr"><span class="asc-attr-n">${ascAttrName(k)}${foco?' <span class="asc-focus-tag">'+L3("treino","training","entreno")+'</span>':''}</span>
      <span class="asc-attr-bar" aria-hidden="true"><span style="width:${Math.max(0,Math.min(100,(v-50)*2))}%"></span></span><span class="asc-attr-v mono">${v}</span></div>`;
  }).join("");
  const q = c.quimica===undefined?50:c.quimica;
  const contratoTxt = c.contrato ? `${L3("até","through","hasta")} ${ascensaoYear(c.contrato.fim)} · ${ascensaoMoney(c.contrato.salario)}/${L3("ano","yr","año")}` : "—";
  return `<div class="asc-card">
    <div class="asc-card-top">
      <div class="asc-ovr"><div class="asc-ovr-v">${ovr}</div><div class="asc-ovr-l mono">OVR</div></div>
      <div class="asc-card-info">
        <div class="asc-card-name">${c.nome} ${countryFlag(c.nacionalidade)}</div>
        <div class="mono asc-card-sub">${roleLabel(c.funcaoAtual||c.funcao)} · ${c.time}</div>
        <div class="asc-fame"><span class="mono">${L3("Fama","Fame","Fama")} ${Math.round(c.fama)}</span><span class="asc-attr-bar" aria-hidden="true"><span style="width:${Math.round(c.fama)}%;background:var(--gold)"></span></span><span class="asc-fame-tier">${ascensaoFameTier(c.fama)}</span></div>
      </div>
    </div>
    <div class="asc-attrs">${barras}</div>
    <div class="test-stats" style="margin-top:10px;">
      <div class="test-stat-row"><span>${L3("Química com o time","Team chemistry","Química con el equipo")}</span><span class="mono">${q}${q>=75?' (+1 OVR)':q<=25?' (−1 OVR)':''}</span></div>
      <div class="test-stat-row"><span>${L3("Contrato","Contract","Contrato")}</span><span class="mono">${contratoTxt}</span></div>
      ${opts.ganhos ? `<div class="test-stat-row"><span>${L3("Ganhos na carreira","Career earnings","Ganancias en la carrera")}</span><span class="mono">${ascensaoMoney(c.ganhos||0)}</span></div>` : ''}
    </div>
  </div>`;
}
function ascensaoWireHTML(items, titulo){
  if(!items || !items.length) return "";
  return `<div class="asc-wire">
    <div class="asc-wire-title">${titulo || "ROSTER WIRE"}</div>
    ${items.map(n=>`<div class="asc-wire-item ${n.tipo}"><span class="mono asc-wire-y">${n.ano}</span><span>${n.texto}</span></div>`).join("")}
  </div>`;
}
function ascensaoCreateHTML(){
  const c = state.carreira || {nome:"", funcao:null, funcoesSecundarias:[], qualidades:[], regiao:null, nacao:null, nacionalidade:null};
  const roleOptionsHTML = SLOT_ORDER.map(rk=>`
    <button class="diff-card angle-sm ${c.funcao===rk?'selected':''}" data-ascfuncao="${rk}" style="padding:12px 6px;">
      <span class="card-title" style="font-size:13px;">${roleLabel(rk)}</span>
    </button>
  `).join("");
  const secondaryOptionsHTML = SLOT_ORDER.filter(rk=>rk!==c.funcao).map(rk=>`
    <button class="diff-card angle-sm ${c.funcoesSecundarias.includes(rk)?'selected':''}" data-ascfuncaosecundaria="${rk}" style="padding:12px 6px;">
      <span class="card-title" style="font-size:13px;">${roleLabel(rk)}</span>
    </button>
  `).join("");
  const qualityTags = ["mm","entry","operator","clutch","igl","lurker","utility"];
  const qualityOptionsHTML = qualityTags.map(tag=>`
    <button class="diff-card angle-sm ${c.qualidades.includes(tag)?'selected':''}" data-ascqualidade="${tag}" style="padding:10px 6px;">
      <span class="card-title" style="font-size:12px;">${tagLabel(tag)}</span>
    </button>
  `).join("");
  const regionOptionsHTML = Object.keys(TEAM_REGIONS).map(r=>`
    <button class="team-option angle-sm ${c.regiao===r?'selected':''}" data-ascregiao="${r}">${r} (${territoryAllOrgs(r).length} times)</button>
  `).join("");
  const subKeys = c.regiao ? Object.keys(ASCENSAO_SUB_SLOTS[c.regiao]) : [];
  const subOptionsHTML = subKeys.length>1 ? subKeys.map(s=>`
    <button class="team-option angle-sm ${c.subregiao===s?'selected':''}" data-ascsub="${s}">${subLabel(s)}</button>
  `).join("") : "";
  const countryOptionsHTML = Object.keys(WC_COUNTRY_TO_SELECAO).sort((a,b)=>countryName(a).localeCompare(countryName(b))).map(code=>`
    <button class="team-option angle-sm ${c.nacionalidade===code?'selected':''}" data-ascpais="${code}">${countryFlag(code)} ${countryName(code)}</button>
  `).join("");
  const canConfirm = c.nome.trim().length>0 && c.funcao && c.regiao && c.nacionalidade && (subKeys.length<=1 || c.subregiao);
  return `
  <div class="panel angle">
    <h1 class="hero" style="font-size:22px;">${t("ascensaoCreateTitle")}</h1>
    <p class="lead">${t("ascensaoCreateLead")}</p>

    <label class="test-slot-label" for="ascensao-name-input" style="display:block;margin:14px 0 6px;">${t("ascensaoNameLabel")}</label>
    <input type="text" id="ascensao-name-input" value="${c.nome.replace(/"/g,'&quot;')}" maxlength="20"
      placeholder="${t("ascensaoNamePlaceholder")}"
      aria-describedby="ascensao-name-hint" autocomplete="off"
      style="width:100%;box-sizing:border-box;background:var(--bg-panel-2);border:1px solid var(--line);color:var(--text);font-family:var(--font-body);font-size:14px;padding:10px;border-radius:2px;"/>
    <p class="field-hint" id="ascensao-name-hint">${LG("Fica salvo só no seu aparelho, nunca é enviado.","Saved only on your device, never sent.","Se guarda solo en tu dispositivo, nunca se envía.")} <button type="button" class="inline-link" data-legal="privacy">${LG("Política de Privacidade","Privacy Policy","Política de Privacidad")}</button></p>

    <p class="test-slot-label" style="display:block;margin:16px 0 6px;">${t("ascensaoRoleLabel")}</p>
    <div class="diff-grid" style="grid-template-columns:repeat(3,1fr);">${roleOptionsHTML}</div>

    ${c.funcao ? `
    <p class="test-slot-label" style="display:block;margin:16px 0 6px;">${t("ascensaoSecondaryRoleLabel")}</p>
    <div class="diff-grid" style="grid-template-columns:repeat(3,1fr);">${secondaryOptionsHTML}</div>
    ` : ''}

    <p class="test-slot-label" style="display:block;margin:16px 0 6px;">${t("ascensaoQualityLabel")}(${c.qualidades.length}/3)</p>
    <div class="diff-grid" style="grid-template-columns:repeat(3,1fr);">${qualityOptionsHTML}</div>

    <p class="test-slot-label" style="display:block;margin:16px 0 6px;">${t("ascensaoRegionLabel")}</p>
    <div class="selecao-grid">${regionOptionsHTML}</div>
    ${subOptionsHTML ? `<p class="test-slot-label" style="display:block;margin:16px 0 6px;">${L3("Sub-região (Open Qualifier)","Sub-region (Open Qualifier)","Subregión (Open Qualifier)")}</p>
    <div class="selecao-grid">${subOptionsHTML}</div>` : ''}

    <p class="test-slot-label" style="display:block;margin:16px 0 6px;">${t("ascensaoNationLabel")}</p>
    <p class="lead" style="margin-top:0;">${t("ascensaoNationLead")}</p>
    <div class="selecao-grid">${countryOptionsHTML}</div>

    <div class="btn-row" style="margin-top:16px;">
      <button class="btn" id="ascensao-confirm-btn" ${canConfirm?'':'disabled'}>${t("ascensaoConfirmBtn")}</button>
      <button class="btn secondary" id="ascensao-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>
  `;
}

function ascensaoRevealHTML(){
  const c = state.carreira;
  return `
  <div class="panel angle" style="text-align:center;">
    <h1 class="hero" style="font-size:22px;">${t("ascensaoRevealTitle")}</h1>
    <p class="lead" style="margin-top:10px;">${t("ascensaoRevealLead")(c.nome, c.time, c.regiao)}</p>
    <div class="test-stats" style="margin-top:18px;text-align:left;">
      <div class="test-stat-row"><span>${t("ascensaoNameLabel")}</span><span class="mono">${c.nome}</span></div>
      <div class="test-stat-row"><span>${t("ascensaoRoleLabel")}</span><span class="mono">${roleLabel(c.funcao)}</span></div>
      ${c.funcoesSecundarias.length ? `<div class="test-stat-row"><span>${t("ascensaoSecondaryRolesLabel")}</span><span class="mono">${c.funcoesSecundarias.map(roleLabel).join(", ")}</span></div>` : ''}
      <div class="test-stat-row"><span>${t("ascensaoQualityLabel")}</span><span class="mono">${c.qualidades.map(tagLabel).join(", ")}</span></div>
      <div class="test-stat-row"><span>${t("ascensaoTeamLabel")}</span><span class="mono">${c.time}</span></div>
      <div class="test-stat-row"><span>${t("ascensaoRegionLabel")}</span><span class="mono">${c.regiao}</span></div>
      ${(()=>{ const r=(c.orgRostersSnapshot||ASCENSAO_TEAM_ROSTERS)[c.time]; const hc=r&&r.coach, ac=r&&r.ac; return (hc?`<div class="test-stat-row"><span>Head Coach</span><span class="mono">${hc}</span></div>`:'')+(ac?`<div class="test-stat-row"><span>Assistant Coach</span><span class="mono">${ac}</span></div>`:''); })()}
      <div class="test-stat-row"><span>${t("ascensaoNationLabel")}</span><span class="mono">${countryFlag(c.nacionalidade)} ${countryName(c.nacionalidade)}</span></div>
    </div>
    ${c.atributos ? `<p class="lead" style="margin-top:14px;">${L3("Você começa no Challengers, como um desconhecido. Treine, ganhe experiência e fama, e os times parceiros vão começar a te chamar.","You start in Challengers as an unknown. Train, gain experience and fame, and partner teams will start calling.","Empiezas en Challengers como un desconocido. Entrena, gana experiencia y fama, y los equipos partner empezarán a llamarte.")}</p>
    <div style="text-align:left;">${ascensaoPlayerCardHTML()}</div>${ascensaoCalendarHTML()}` : ''}
    <div class="btn-row" style="justify-content:center;margin-top:18px;">
      <button class="btn" id="ascensao-start-season-btn">${t("ascensaoStartSeasonBtn")}</button>
    </div>
  </div>
  `;
}

// Traduz o resultado de uma temporada do Rumo à Ascensão pro texto certo.
// Mostra a colocação real do jogador na fase Regional — Campeão, Vice, ou eliminado em tal
// fase do chaveamento (reaproveita os rótulos do próprio chaveamento, tipo "Semifinal").
// Texto da colocação num evento da temporada.
//  - sem `stageName`: texto regional clássico (modo Regional).
//  - com `stageName`: o nome do evento entra na frase ("CAMPEÃO — KICKOFF"), pra não dizer
//    "campeão regional" em Masters, Cups ou Open Qualifier.
//  - `short`: só a colocação, quando o nome do evento já aparece ao lado.
function ascensaoRegionalPlacementLabel(placement, stageName, short){
  if(!placement) return "";
  if(!stageName && !short){
    if(placement.type==="champion") return t("ascensaoRegionalChampionTitle");
    if(placement.type==="runnerup") return t("ascensaoRegionalRunnerupTitle");
    if(placement.type==="groups") return t("ascensaoRegionalGroupsTitle");
    if(placement.type==="playoffs") return `${t("ascensaoEliminatedPrefix")} — ${bracketLabel(placement.stageLabelKey)}`;
    return "";
  }
  const nome = stageName && !short ? ` — ${String(stageName).toUpperCase()}` : "";
  if(placement.type==="champion") return L3("CAMPEÃO","CHAMPION","CAMPEÓN") + nome;
  if(placement.type==="runnerup") return L3("VICE-CAMPEÃO","RUNNER-UP","SUBCAMPEÓN") + nome;
  if(placement.type==="groups") return L3("ELIMINADO NA FASE DE GRUPOS","ELIMINATED IN THE GROUP STAGE","ELIMINADO EN LA FASE DE GRUPOS") + nome;
  if(placement.type==="playoffs") return `${t("ascensaoEliminatedPrefix")} — ${bracketLabel(placement.stageLabelKey)}${nome}`;
  return "";
}
function ascensaoQualifiedLabel(qualificou){
  return qualificou ? t("ascensaoQualifiedTitle") : t("ascensaoRegionalPlayoffsTitle");
}
function ascensaoResultLabel(resultado){
  return {
    champion: t("championTitle"),
    runnerup: t("runnerUpTitle"),
    worldPlayoffs: t("playoffsEliminatedTitle"),
    worldGroups: t("groupsEliminatedTitle"),
    playoffs: t("playoffsEliminatedTitle"),
    groups: t("groupsEliminatedTitle"),
    regionalPlayoffs: t("ascensaoRegionalPlayoffsTitle"),
    regionalGroups: t("ascensaoRegionalGroupsTitle"),
    eliminatedGroups: t("ascensaoRegionalGroupsTitle"),
    eliminatedPlayoffs: t("ascensaoRegionalPlayoffsTitle"),
    qualified: t("ascensaoQualifiedTitle"),
    notQualified: L3("Não classificou nos qualificatórios","Did not qualify","No clasificó en los clasificatorios"),
    notCalled: L3("Não convocado","Not called up","No convocado"),
  }[resultado];
}
function ascensaoRoleSwitchHTML(){
  const c = state.carreira;
  const funcaoAtual = (c.funcaoAtual && [c.funcao, ...c.funcoesSecundarias].includes(c.funcaoAtual)) ? c.funcaoAtual : c.funcao;
  const novaFuncao = c.pendingRoleSwitchData.novaFuncao;
  return `
  <div class="panel angle">
    <h1 class="hero" style="font-size:20px;">${t("ascensaoRoleSwitchTitle")}</h1>
    <p style="color:var(--muted);margin:6px 0 16px;">${t("ascensaoRoleSwitchBody")(roleLabel(funcaoAtual), roleLabel(novaFuncao))}</p>
    <div class="btn-row">
      <button class="btn" id="ascensao-roleswitch-yes">${t("ascensaoRoleSwitchYesBtn")(roleLabel(novaFuncao))}</button>
      <button class="btn" id="ascensao-roleswitch-no">${t("ascensaoRoleSwitchNoBtn")(roleLabel(funcaoAtual))}</button>
    </div>
  </div>
  `;
}
function ascensaoOfferHTML(){
  const c = state.carreira;
  const ofertasHTML = c.ofertas.map((oferta, i)=>{
    // prévia EXATA de como o time fica se aceitar: os 5 titulares por função (com você),
    // técnico principal e auxiliar — é o mesmo elenco que vai entrar em campo.
    const jogadoresHTML = (oferta.elenco ? oferta.elenco.map(e=>{
      const p = e.isCharacter ? null : poolGet(e.nome);
      const flag = e.isCharacter ? (e.country?countryFlag(e.country):'') : (p?playerFlag(p):'');
      return `<div class="test-stat-row"><span${e.isCharacter?' style="color:var(--gold);font-weight:700;"':''}>${e.isCharacter?'★ ':''}${e.nome} ${flag}</span><span class="mono">${roleLabel(e.role)}${e.overall?' · '+e.overall:''}</span></div>`;
    }) : oferta.jogadores.map(nome=>{
      const p = poolGet(nome);
      return `<div class="test-stat-row"><span>${nome} ${p?playerFlag(p):''}</span><span class="mono">${p?roleLabel(p.roles[0]):''}</span></div>`;
    })).join("");
    const acHTML = oferta.ac ? `<p style="font-family:var(--font-display);color:var(--text);margin:-4px 0 10px;font-size:13px;">${t("ascensaoOfferAcLabel")}: ${oferta.ac} ${countryFlag(COACH_COUNTRY[oferta.ac.toLowerCase()])}</p>` : '';
    const ratingHTML = oferta.rating ? `<p class="mono" style="color:var(--muted);font-size:12px;margin:0 0 8px;">${t("ascensaoOfferRatingLabel")}: ${Math.round(oferta.rating)}</p>` : '';
    return `
    <div class="history-item" style="margin-bottom:14px;text-align:left;">
      <h2 style="font-family:var(--font-display);margin:0 0 6px;">${oferta.org} <span class="mono" style="color:var(--muted);font-size:12px;">(${oferta.regiao})</span></h2>
      <p style="font-family:var(--font-display);font-weight:700;color:var(--crimson);margin:0 0 8px;font-size:13px;">${t("ascensaoOfferRoleLabel")}: ${roleLabel(oferta.funcao)}</p>
      <p style="font-family:var(--font-display);color:var(--text);margin:0 0 10px;font-size:13px;">${t("ascensaoOfferCoachLabel")}: ${oferta.coach||"—"} ${oferta.coach?countryFlag(COACH_COUNTRY[oferta.coach.toLowerCase()]):''}</p>
      ${acHTML}${ratingHTML}
      ${oferta.contrato ? `<p class="mono" style="color:var(--gold);font-size:12px;margin:0 0 8px;">${L3("Contrato","Contract","Contrato")}: ${oferta.contrato.duracao} ${oferta.contrato.duracao===1?L3("temporada","season","temporada"):L3("temporadas","seasons","temporadas")} · ${ascensaoMoney(oferta.contrato.salario)}/${L3("ano","yr","año")}${oferta.parceiro?' · '+L3("time parceiro","partner team","equipo partner"):' · Challengers'}</p>` : ''}
      <div class="test-stats">${jogadoresHTML}</div>
      <div class="btn-row" style="margin-top:10px;">
        <button class="btn" data-ascoferta="${i}">${t("ascensaoOfferAcceptBtn")}</button>
      </div>
    </div>`;
  }).join("");
  return `
  <div class="panel angle" style="text-align:center;">
    <h1 class="hero" style="font-size:22px;">${t("ascensaoOfferTitle")}</h1>
    <p class="lead" style="margin-top:8px;">${c.ofertasMidSeason ? L3("Janela do meio do ano: ","Mid-season window: ","Ventana de mitad de año: ") : ''}${t("ascensaoOfferLead")(c.ofertas.length)}</p>
    ${c.atributos ? `<p class="mono" style="color:var(--muted);font-size:12px;margin:0;">${L3("Fama","Fame","Fama")} ${Math.round(c.fama)} · ${ascensaoFameTier(c.fama)} · OVR ${ascensaoAttrOverall(c)}${c.contrato && !c.ofertasMidSeason ? ' · '+(ascensaoContractActive(c) ? L3("contrato até ","contract through ","contrato hasta ")+ascensaoYear(c.contrato.fim) : L3("contrato encerrado","contract expired","contrato terminado")) : ''}</p>` : ''}
    <div style="margin-top:14px;max-height:420px;overflow-y:auto;">${ofertasHTML}</div>
    <div class="btn-row" style="justify-content:center;margin-top:8px;">
      <button class="btn secondary" id="ascensao-offer-decline-btn">${c.atributos ? (!c.ofertasMidSeason && !ascensaoContractActive(c) ? L3("Renovar com ","Re-sign with ","Renovar con ")+c.time : L3("Ficar no ","Stay at ","Quedarse en ")+c.time) : t("ascensaoOfferDeclineBtn")}</button>
    </div>
  </div>
  `;
}
function ascensaoStageSummaryHTML(){
  const c = state.carreira;
  const s = c.stageSummary;
  const partidasHTML = (s.journey && s.journey.length) ? `
    <div class="pool-info" style="justify-content:center;margin-top:16px;"><span class="mono">${t("journeyLabel")}</span></div>
    <div class="journey-table" style="max-height:260px;overflow-y:auto;">
      ${s.journey.map(j=>`
        <div class="journey-row">
          <div class="jr-stage">${j.stageLabel}</div>
          <div class="jr-opp">${j.opponent}</div>
          <div class="jr-score">${j.score}</div>
          <div class="jr-result ${j.result==='W'?'win':'loss'}">${j.result}</div>
        </div>`).join("")}
    </div>` : "";
  return `
  <div class="panel angle" style="text-align:center;">
    <h1 class="hero" style="font-size:22px;">${s.nomeCompeticao}</h1>
    <p style="font-family:var(--font-display);font-weight:700;font-size:20px;color:var(--gold);margin:14px 0;">${s.label}</p>
    ${s.qualificadoLabel ? `<p style="font-family:var(--font-display);font-weight:700;font-size:15px;color:var(--muted);margin:-8px 0 14px;">${s.qualificadoLabel}</p>` : ''}
    ${s.mvp ? `
    <div class="mvp-card angle-sm">
      <div class="mvp-eyebrow">${t("mvpLabel")}</div>
      <div class="mvp-name">${s.mvp.name} ${playerFlag(s.mvp)}</div>
      <div class="mvp-role">${roleLabel(s.mvp.role)}</div>
      <div class="mvp-kda">${s.mvp.k}/${s.mvp.d}/${s.mvp.a}</div>
    </div>` : ''}
    ${partidasHTML}
    ${ascensaoSummaryCareerHTML(s)}
    <div class="btn-row" style="justify-content:center;margin-top:18px;">
      <button class="btn" id="ascensao-stage-continue-btn">${t("ascensaoStageContinueBtn")}</button>
    </div>
  </div>
  `;
}
function ascensaoSummaryCareerHTML(s){
  const c = state.carreira;
  const cr = s.carreira;
  if(!cr) return "";
  const desempenho = cr.series ? `<div class="test-stats" style="margin-top:14px;text-align:left;">
      <div class="test-stat-row"><span>${L3("Seu desempenho","Your performance","Tu rendimiento")}</span><span class="mono">${cr.k}/${cr.d}/${cr.a} · rating ${cr.rating.toFixed(2)}</span></div>
      <div class="test-stat-row"><span>${L3("Fama","Fame","Fama")}</span><span class="mono" style="color:${cr.dFama>=0?'var(--teal)':'var(--crimson)'}">${cr.dFama>=0?'+':''}${cr.dFama} → ${Math.round(c.fama)}</span></div>
    </div>` : `<div class="test-stats" style="margin-top:14px;text-align:left;"><div class="test-stat-row"><span>${L3("Fama","Fame","Fama")}</span><span class="mono">${cr.dFama>=0?'+':''}${cr.dFama} → ${Math.round(c.fama)}</span></div></div>`;
  const treinoBtns = ASC_ATTRS.map(k=>`<button class="team-option angle-sm ${c.treinoFoco===k?'selected':''}" data-asctreino="${k}" aria-pressed="${c.treinoFoco===k}">${ascAttrName(k)} <span class="mono">${Math.round(c.atributos[k])}</span></button>`).join("");
  const treino = c.treinoPontos ? `<div class="asc-box">
      <div class="asc-box-title">${L3("Treino","Training","Entrenamiento")}: ${c.treinoPontos} ${c.treinoPontos===1?L3("ponto","point","punto"):L3("pontos","points","puntos")}</div>
      <p class="lead" style="margin:4px 0 8px;font-size:13px;">${L3("Escolha o foco antes de seguir. Quanto mais alto o atributo, menos ele sobe.","Pick a focus before moving on. The higher the attribute, the slower it grows.","Elige el foco antes de seguir. Cuanto más alto el atributo, menos sube.")}</p>
      <div class="selecao-grid">${treinoBtns}</div></div>` : "";
  let entrevista = "";
  if(cr.entrevista){
    if(cr.entrevistaResp){
      const op = cr.entrevista.opcoes.find(o=>o.id===cr.entrevistaResp);
      entrevista = `<div class="asc-box"><div class="asc-box-title">${L3("Entrevista","Interview","Entrevista")}</div><p style="margin:4px 0;color:var(--muted);">${cr.entrevista.pergunta}</p><p style="margin:4px 0;">“${op.texto}”</p></div>`;
    } else {
      entrevista = `<div class="asc-box"><div class="asc-box-title">${L3("Entrevista pós-jogo","Post-match interview","Entrevista post-partido")}</div>
        <p style="margin:4px 0 8px;">${cr.entrevista.pergunta}</p>
        ${cr.entrevista.opcoes.map(o=>`<button class="team-option angle-sm asc-answer" data-ascentrevista="${o.id}">“${o.texto}”</button>`).join("")}
        <p class="field-hint">${L3("Respostas humildes ajudam a química; polêmicas dão fama, mas irritam o time.","Humble answers help chemistry; spicy ones bring fame but annoy the team.","Las respuestas humildes ayudan a la química; las polémicas dan fama pero molestan al equipo.")}</p></div>`;
    }
  }
  return `${ascensaoCalendarHTML()}${desempenho}${treino}${entrevista}${ascensaoWireHTML(s.noticias)}`;
}
function ascensaoSeasonHTML(){
  const c = state.carreira;
  const lastEntry = c.historico[c.historico.length-1];
  const historicoHTML = c.historico.map(h=>`
    <div class="history-item" style="margin-bottom:8px;">
      <div class="pool-info" style="margin-bottom:0;">
        <span class="mono">${t("ascensaoSeasonLabel")(h.temporada)}</span>
        <span class="history-team">${h.time} (${h.regiao})</span>
      </div>
      ${h.stages ? '' : `<div style="margin-top:4px;color:var(--muted);font-size:12px;">${ascensaoStageName("kickoff")}: ${ascensaoKickoffLabel(h)}</div>`}
      ${ascensaoStagesRows(h)}
      ${h.mundialResultado ? `<div style="margin-top:2px;color:var(--muted);font-size:12px;">Champions: ${ascensaoResultLabel(h.mundialResultado)}</div>` : ''}
      ${h.copaResultado ? `<div style="margin-top:2px;color:var(--gold);font-size:12px;">${t("ascensaoWorldCupLabel")}: ${ascensaoResultLabel(h.copaResultado)}</div>` : ''}
    </div>
  `).join("");
  const partidasHTML = (lastEntry.journey && lastEntry.journey.length) ? `
    <div class="pool-info" style="justify-content:center;margin-top:16px;"><span class="mono">${t("journeyLabel")}</span></div>
    <div class="journey-table" style="max-height:220px;overflow-y:auto;">
      ${lastEntry.journey.map(j=>`
        <div class="journey-row">
          <div class="jr-stage">${j.stageLabel}</div>
          <div class="jr-opp">${j.opponent}</div>
          <div class="jr-score">${j.score}</div>
          <div class="jr-result ${j.result==='W'?'win':'loss'}">${j.result}</div>
        </div>`).join("")}
    </div>` : "";
  const isOver = c.temporada > 16;
  return `
  <div class="panel angle" style="text-align:center;">
    <h1 class="hero" style="font-size:22px;">${t("ascensaoSeasonLabel")(lastEntry.temporada)}</h1>
    <p class="lead" style="margin-top:8px;">${c.nome} ${countryFlag(c.nacionalidade)} — ${lastEntry.time}</p>
    <div class="kpis" style="text-align:left;">
      <div class="kpi"><div class="kpi-l mono">${t("kpiSeason")}</div><div class="kpi-v">${Math.min(c.temporada-1,16)}/16</div></div>
      <div class="kpi"><div class="kpi-l mono">${t("kpiTeam")}</div><div class="kpi-v" style="font-size:15px;">${lastEntry.time}</div></div>
      <div class="kpi"><div class="kpi-l mono">${t("kpiRegionalTitles")}</div><div class="kpi-v gold">${c.historico.reduce((n,h)=>n+ascensaoRegionalTitleCount(h),0)}</div></div>
      <div class="kpi"><div class="kpi-l mono">${t("kpiWorldTitles")}</div><div class="kpi-v teal">${c.historico.reduce((n,h)=>n+ascensaoWorldTitleCount(h),0)}</div></div>
    </div>
    <div class="test-stats" style="margin:14px 0;text-align:left;">
      ${lastEntry.stages ? '' : `<div class="test-stat-row"><span>${ascensaoStageName("kickoff")}</span><span class="mono" style="color:var(--gold);">${ascensaoKickoffLabel(lastEntry)}</span></div>`}
      ${ascensaoStagesRows(lastEntry, "row")}
      ${lastEntry.mundialResultado ? `<div class="test-stat-row"><span>Champions</span><span class="mono" style="color:var(--gold);">${ascensaoResultLabel(lastEntry.mundialResultado)}</span></div>` : ''}
      ${lastEntry.copaResultado ? `<div class="test-stat-row"><span>${t("ascensaoWorldCupLabel")}</span><span class="mono" style="color:var(--teal);">${ascensaoResultLabel(lastEntry.copaResultado)}</span></div>` : ''}
    </div>
    ${partidasHTML}
    ${c.atributos ? `<div style="text-align:left;">${ascensaoPlayerCardHTML({ganhos:true})}</div>` : ''}
    ${lastEntry.premio ? ascensaoAwardsHTML(lastEntry) : ''}
    ${c.atributos ? ascensaoWireHTML((c.noticias||[]).filter(n=>n.temporada===lastEntry.temporada).slice(0,12), "ROSTER WIRE · "+ascensaoYear(lastEntry.temporada)) : ''}
    <div class="history-list" style="text-align:left;margin-top:18px;max-height:220px;overflow-y:auto;">${historicoHTML}</div>
    ${!isOver && c.atributos ? `<p class="field-hint" style="margin-top:12px;">${ascensaoContractActive(c) ? (c.pedidoSaida ? L3("Você pediu pra sair: vão chegar propostas de outros times.","You asked to leave: offers from other teams will come.","Pediste salir: llegarán ofertas de otros equipos.") : L3("Com contrato em vigor, propostas só aparecem às vezes.","With a contract in place, offers only come sometimes.","Con contrato vigente, las ofertas solo llegan a veces.")) : L3("Seu contrato acabou: você vai receber propostas.","Your contract is over: you'll receive offers.","Tu contrato terminó: recibirás ofertas.")}</p>` : ''}
    <div class="btn-row sticky-back" style="flex-wrap:wrap;">
      ${isOver ? `
        <button class="btn" id="ascensao-finish-btn">${t("ascensaoSeeFinalBtn")}</button>
      ` : `
        <button class="btn" id="ascensao-continue-same-btn">${t("ascensaoContinueSameBtn")(lastEntry.time)}</button>
        ${c.atributos && ascensaoContractActive(c) ? `<button class="btn secondary" id="ascensao-request-exit-btn" aria-pressed="${!!c.pedidoSaida}">${c.pedidoSaida ? L3("Cancelar pedido de saída","Cancel exit request","Cancelar pedido de salida") : L3("Pedir pra sair do ","Ask to leave ","Pedir salir de ")+c.time}</button>` : ''}
      `}
    </div>
  </div>
  `;
}

function ascensaoAwardsHTML(h){
  const p = h.premio;
  const destaque = p.jogadorDoAno ? L3("JOGADOR DO ANO","PLAYER OF THE YEAR","JUGADOR DEL AÑO") : p.selecao ? L3("SELEÇÃO DO ANO","TEAM OF THE YEAR","EQUIPO DEL AÑO") : null;
  return `<div class="asc-box" style="text-align:left;">
    <div class="asc-box-title">${L3("Melhores do ano","Best of the year","Mejores del año")} ${ascensaoYear(h.temporada)}</div>
    ${destaque ? `<p style="font-family:var(--font-display);font-weight:700;color:var(--gold);margin:6px 0;">${destaque}</p>` : ''}
    <div class="test-stats">
      ${p.top.map((x,i)=>`<div class="test-stat-row"><span${x.eu?' style="color:var(--gold);font-weight:700;"':''}>${i+1}. ${x.nome}</span><span class="mono">${x.time}</span></div>`).join("")}
      ${p.pos>5 ? `<div class="test-stat-row"><span style="color:var(--gold);font-weight:700;">${p.pos<=50 ? p.pos+'. '+state.carreira.nome : state.carreira.nome+' — '+L3('fora do top 50','outside the top 50','fuera del top 50')}</span><span class="mono">${h.time}</span></div>` : ''}
      <div class="test-stat-row"><span>${L3("Sua temporada","Your season","Tu temporada")}</span><span class="mono">${p.k}/${p.d}/${p.a} · rating ${p.rating.toFixed(2)} · ${p.mvps} MVP</span></div>
    </div></div>`;
}
function regionalStandingsHTML(){
  const tr = state.tournament;
  const n = tr.regionalFormat.qualifiersPerGroup;
  const myLetter = tr.myGroupLetter;
  const otherLetter = myLetter==="A" ? "B" : "A";

  const tableRows = (ranking, groupIsMine) => ranking.map((s,i)=>{
    const classificado = i<n;
    const isMe = s.team.isPlayer;
    const roundDiff = s.roundsWon - s.roundsLost;
    return `
    <div class="standings-row ${isMe?'me':''} ${classificado?'qualified':''}">
      <span class="standings-pos">${t("ordinal")(i+1)}</span>
      <span class="standings-name">${s.team.name}${isMe?' <span class="mono" style="color:var(--crimson);">('+t("youLabel")+')</span>':''}</span>
      <span class="standings-pts">${s.points} ${t("ptsAbbrev")}</span>
      <span class="standings-wl mono">${t("standingsWLRow")(s.wins, s.losses)}</span>
      <span class="standings-rd mono">${roundDiff>=0?'+':''}${roundDiff}</span>
    </div>`;
  }).join("");

  return `
  <div class="panel angle">
    <h1 class="hero" style="font-size:22px;">${tr.singleGroup ? "Last Chance Qualifier" : t("regionalStandingsTitle")}</h1>
    <p class="lead">${tr.singleGroup ? LG("Todos jogaram contra todos uma vez. Quem terminou em 1º fica com a vaga.","Everyone played everyone once. First place takes the slot.","Todos jugaron contra todos una vez. El 1º se queda con el cupo.") : t("regionalStandingsLead")(n)}</p>

    <h2 style="font-family:var(--font-display);margin:16px 0 6px;">${t("groupWord")} ${myLetter} ${myLetter===tr.myGroupLetter?'':''}</h2>
    <div class="standings-table">
      <div class="standings-row standings-header mono">
        <span class="standings-pos">#</span>
        <span class="standings-name">${t("teamWord")}</span>
        <span class="standings-pts">${t("ptsAbbrev")}</span>
        <span class="standings-wl">${t("standingsWLHeader")}</span>
        <span class="standings-rd">${t("standingsRDHeader")}</span>
      </div>
      ${tableRows(tr.regionalGroups.myGroup.finalRanking, true)}
    </div>

    ${tr.singleGroup ? "" : `<h2 style="font-family:var(--font-display);margin:16px 0 6px;">${t("groupWord")} ${otherLetter}</h2>
    <div class="standings-table">
      <div class="standings-row standings-header mono">
        <span class="standings-pos">#</span>
        <span class="standings-name">${t("teamWord")}</span>
        <span class="standings-pts">${t("ptsAbbrev")}</span>
        <span class="standings-wl">${t("standingsWLHeader")}</span>
        <span class="standings-rd">${t("standingsRDHeader")}</span>
      </div>
      ${tableRows(tr.regionalGroups.otherGroup.finalRanking, false)}
    </div>`}

    <div class="btn-row" style="margin-top:16px;">
      <button class="btn" id="regional-standings-continue-btn">${tr.singleGroup ? t("ascensaoStageContinueBtn") : t("regionalContinuePlayoffsBtn")}</button>
    </div>
  </div>
  `;
}

function ascensaoFinalHTML(){
  const c = state.carreira;
  const regionalTitles = c.historico.reduce((n,h)=>n+ascensaoRegionalTitleCount(h),0);
  const mundialTitles = c.historico.reduce((n,h)=>n+ascensaoWorldTitleCount(h),0);
  const copaTitles = c.historico.filter(h=>h.copaResultado==="champion").length;
  const historicoHTML = c.historico.map(h=>`
    <div class="history-item" style="margin-bottom:8px;">
      <div class="pool-info" style="margin-bottom:0;">
        <span class="mono">${t("ascensaoSeasonLabel")(h.temporada)}</span>
        <span class="history-team">${h.time} (${h.regiao})</span>
      </div>
      ${h.stages ? '' : `<div style="margin-top:4px;color:var(--muted);font-size:12px;">${ascensaoStageName("kickoff")}: ${ascensaoKickoffLabel(h)}</div>`}
      ${ascensaoStagesRows(h)}
      ${h.mundialResultado ? `<div style="margin-top:2px;color:var(--muted);font-size:12px;">Champions: ${ascensaoResultLabel(h.mundialResultado)}</div>` : ''}
      ${h.copaResultado ? `<div style="margin-top:2px;color:var(--gold);font-size:12px;">${t("ascensaoWorldCupLabel")}: ${ascensaoResultLabel(h.copaResultado)}</div>` : ''}
    </div>
  `).join("");
  return `
  <div class="panel angle" style="text-align:center;">
    <h1 class="hero" style="font-size:22px;">${t("ascensaoFinalTitle")}</h1>
    <p class="lead" style="margin-top:8px;">${countryFlag(c.nacionalidade)} ${t("ascensaoFinalLead")(c.nome)}</p>
    <div class="test-stats" style="margin:14px 0;">
      <div class="test-stat-row"><span>${t("ascensaoMundialLabel")}</span><span class="mono" style="color:var(--gold);">${mundialTitles}</span></div>
      <div class="test-stat-row"><span>${t("ascensaoRegionalLabel")}</span><span class="mono" style="color:var(--gold);">${regionalTitles}</span></div>
      <div class="test-stat-row"><span>${t("ascensaoWorldCupLabel")}</span><span class="mono" style="color:var(--gold);">${copaTitles}</span></div>
    </div>
    ${c.atributos ? ascensaoHallHTML() : ''}
    <div class="history-list" style="text-align:left;margin-top:18px;max-height:340px;overflow-y:auto;">${historicoHTML}</div>
    <div class="btn-row" style="justify-content:center;margin-top:18px;">
      <button class="btn" id="ascensao-restart-btn">${t("playAgain")}</button>
    </div>
    <div class="share-row">
      <button class="share-btn" id="ascensao-share-x-btn">
        <svg width="15" height="15" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 6 L26 26 M26 6 L6 26" stroke="currentColor" stroke-width="4.5" stroke-linecap="square"/>
        </svg>
        ${t("shareXBtn")}
      </button>
    </div>
  </div>
  `;
}

function ascensaoHallHTML(){
  const c = state.carreira;
  const L = ascensaoLegacy();
  const pr = c.premios || {jogadorDoAno:0, selecao:0};
  return `<div class="asc-box asc-hall">
    <div class="asc-box-title">${L3("Hall da Fama","Hall of Fame","Salón de la Fama")}</div>
    <p style="font-family:var(--font-display);font-weight:700;font-size:20px;color:var(--gold);margin:6px 0 10px;">${L.nivel}</p>
    <div class="test-stats" style="text-align:left;">
      <div class="test-stat-row"><span>${L3("Jogador do Ano","Player of the Year","Jugador del Año")}</span><span class="mono">${pr.jogadorDoAno}</span></div>
      <div class="test-stat-row"><span>${L3("Seleção do Ano","Team of the Year","Equipo del Año")}</span><span class="mono">${pr.selecao}</span></div>
      <div class="test-stat-row"><span>MVPs</span><span class="mono">${c.mvpCount||0}</span></div>
      <div class="test-stat-row"><span>${L3("Overall máximo","Peak overall","Overall máximo")}</span><span class="mono">${c.maxOverall||ascensaoAttrOverall(c)}</span></div>
      <div class="test-stat-row"><span>${L3("Fama máxima","Peak fame","Fama máxima")}</span><span class="mono">${Math.round(c.maxFama||c.fama)}</span></div>
      <div class="test-stat-row"><span>${L3("Times defendidos","Teams played for","Equipos defendidos")}</span><span class="mono">${(c.timesDefendidos||[]).join(", ")}</span></div>
      <div class="test-stat-row"><span>${L3("Ganhos na carreira","Career earnings","Ganancias en la carrera")}</span><span class="mono">${ascensaoMoney(c.ganhos||0)}</span></div>
    </div></div>`;
}
