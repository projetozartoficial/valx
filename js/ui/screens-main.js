/* ==========================================================
   screens-main.js — Telas: início, regras, novidades, histórico e criador
   ========================================================== */

function introHTML(){
  return `
  <div class="panel angle hero-panel">
    <div class="eyebrow mono">${LX("VALX, DA ZART JOGOS","VALX, BY ZART JOGOS","VALX, DE ZART JOGOS")} · ${t("introEyebrow")}</div>
    <h1 class="hero">${t("hero")}</h1>
    <p class="intro-stats mono">${t("introStats")(new Set(POOL.map(p=>p.name.toLowerCase())).size.toLocaleString(state.lang==="en"?"en-US":state.lang==="es"?"es":"pt-BR"), Object.keys(ASCENSAO_TEAM_ROSTERS).length, COACHES.length)}</p>
    <p class="lead">${t("lead")}</p>
    ${ascensaoSaveMeta ? `<div class="resume"><button class="resume-btn season-resume" id="ascensao-resume-btn">${t("resumeCareerBtn")(ascensaoSaveMeta.nome, ascensaoSaveMeta.time, ascensaoSaveMeta.temporada)}</button></div>` : ""}
    <div class="mode-grid">
      <button class="mode-card angle-sm" data-mode="classico">
        <div class="mode-text"><span class="card-title">${t("diffClassicoTitle")}</span><p>${t("diffClassicoDesc")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
      <button class="mode-card angle-sm" data-mode="regional">
        <div class="mode-text"><span class="card-title">${t("regionalModeBtn")}</span><p>${t("regionalModeDesc")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
      <button class="mode-card angle-sm" data-mode="selva">
        <div class="mode-text"><span class="card-title">${t("diffSelvaTitle")}</span><p>${t("diffSelvaDesc")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
      <button class="mode-card angle-sm" data-mode="copa">
        <div class="mode-text"><span class="card-title">${t("diffCopaTitle")}</span><p>${t("diffCopaDesc")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
      <button class="mode-card angle-sm" data-mode="reconstrucao">
        <div class="mode-text"><span class="card-title">${t("reconModeBtn")}</span><p>${t("reconModeDesc")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
      <button class="mode-card angle-sm" data-mode="leilao">
        <div class="mode-text"><span class="card-title">${LX("Leilão","Auction","Subasta")}</span><p>${LX("Dê lances contra 3 a 15 bots e monte seu time","Bid against 3 to 15 bots and build your team","Puja contra 3 a 15 bots y arma tu equipo")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
      <button class="mode-card angle-sm" data-mode="ascensao">
        <div class="mode-text"><span class="card-title">${t("ascensaoModeBtn")}</span><p>${t("ascensaoModeDesc")}</p></div>
        <div class="mode-arrow">›</div>
      </button>
    </div>
    <div class="rules-btn-row">
      <button class="rules-link" id="rules-btn">${t("rulesLink")}</button>
      <button class="rules-link" id="history-btn">${t("historyLink")}</button>
    </div>
  </div>
  <div class="panel how">
    <div class="eyebrow mono" style="margin-bottom:0;">${t("howTitle").toUpperCase()}</div>
    ${t("howSteps").map((x,i)=>`<div class="how-step"><b>${i+1}</b><span>${x}</span></div>`).join("")}
  </div>
  <p class="disclaimer">${t("disclaimer")}</p>
  <div class="footer-social">
    <button class="social-link" id="creator-btn" aria-label="Sobre o criador">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="8" r="3.5" stroke="#F5F5F5" stroke-width="1.8"/>
        <path d="M4.5 20c1.2-4 4-6 7.5-6s6.3 2 7.5 6" stroke="#F5F5F5" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    </button>
  </div>
  `;
}

function rulesHTML(){
  const sectionsHTML = t("rulesSections").map(sec=>`
    <div class="rules-section">
      <h2>${sec.title}</h2>
      ${sec.body}
    </div>
  `).join("");
  return `
  <div class="panel angle">
    <h1 class="hero" style="font-size:22px;">${t("rulesTitle")}</h1>
    ${sectionsHTML}
    <div class="btn-row" style="margin-top:6px;">
      <button class="btn" id="rules-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>
  `;
}

function changelogHTML(){
  const sectionsHTML = t("changelogSections").map(sec=>`
    <div class="rules-section">
      <h2>${sec.title}</h2>
      ${sec.body}
    </div>
  `).join("");
  return `
  <div class="panel angle">
    <h1 class="hero" style="font-size:22px;">${t("changelogTitle")}</h1>
    ${sectionsHTML}
    <div class="btn-row" style="margin-top:6px;">
      <button class="btn" id="changelog-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>
  `;
}

function historyHTML(){
  const list = state.campaignHistoryList || [];
  const resultLabel = (rec)=>{
    if(rec.resultType==="ascensao") return t("ascensaoModeBtn");
    if(rec.resultType==="champion"){
      if(rec.difficulty==="regional" && rec.regionalRegiao) return t("regionalChampionTitle")(rec.regionalRegiao);
      return t("championTitle");
    }
    if(rec.resultType==="runnerup") return t("runnerUpTitle");
    if(rec.resultType==="playoffs") return `${t("playoffsEliminatedTitle")} (${bracketLabel(rec.stageLabelKey)})`;
    return t("groupsEliminatedTitle");
  };
  const resultColor = (rec)=> rec.resultType==="ascensao" ? "var(--gold)" : rec.resultType==="champion" ? "var(--gold)" : (rec.resultType==="runnerup" ? "var(--text)" : "var(--crimson)");
  const rowsHTML = list.length ? list.map(rec=>{
    if(rec.resultType==="ascensao"){
      return `
    <div class="history-item angle-sm">
      <div class="history-top">
        <span class="history-team">${countryFlag(rec.ascensaoNacionalidade)} ${rec.ascensaoNome}</span>
        <span class="history-date mono">${new Date(rec.date).toLocaleDateString()}</span>
      </div>
      <div class="history-result" style="color:${resultColor(rec)};">${resultLabel(rec)}</div>
      <div class="history-meta mono">${t("ascensaoMundialLabel")}: ${rec.ascensaoMundialTitles} · ${t("ascensaoRegionalLabel")}: ${rec.ascensaoRegionalTitles} · ${t("ascensaoWorldCupLabel")}: ${rec.ascensaoCopaTitles}${rec.ascensaoMvpCount ? " · MVP: "+rec.ascensaoMvpCount : ""}</div>
    </div>
  `;
    }
    return `
    <div class="history-item angle-sm">
      <div class="history-top">
        <span class="history-team">${selecaoLabel(rec.teamName) || "—"}</span>
        <span class="history-date mono">${new Date(rec.date).toLocaleDateString()}</span>
      </div>
      <div class="history-result" style="color:${resultColor(rec)};">${resultLabel(rec)}</div>
      <div class="history-meta mono">${t("shareCampaignLabel")}: ${rec.record} · ${t("shareOverallLabel")}: ${rec.overall}${rec.mvpName ? " · MVP: "+rec.mvpName : ""}</div>
    </div>
  `;
  }).join("") : `<p class="lead" style="text-align:center;">${t("historyEmpty")}</p>`;
  return `
  <div class="panel angle">
    <h1 class="hero" style="font-size:22px;">${t("historyTitle")}</h1>
    <div class="history-list">${rowsHTML}</div>
    <div class="btn-row" style="margin-top:14px;">
      <button class="btn" id="history-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>
  `;
}

function creatorHTML(){
  return `
  <div class="panel angle" style="text-align:center;">
    <h1 class="hero" style="font-size:22px;">${t("creatorTitle")}</h1>
    <p class="lead" style="margin-top:10px;">${t("creatorBody")}</p>
    <a class="social-link" href="https://x.com/wasmorf1?s=11" target="_blank" rel="noopener noreferrer" aria-label="${LG("Perfil do criador no X (abre outro site em nova aba)","Creator's profile on X (opens another site in a new tab)","Perfil del creador en X (abre otro sitio en una pestaña nueva)")}" style="margin:18px auto 0;">
      <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <path d="M6 6 L26 26 M26 6 L6 26" stroke="#F5F5F5" stroke-width="4.5" stroke-linecap="square"/>
      </svg>
    </a>
    <p class="field-hint" style="text-align:center;">${LG("O link abre o X, um site de terceiros.","The link opens X, a third-party site.","El enlace abre X, un sitio de terceros.")}</p>
    <div class="btn-row" style="justify-content:center;margin-top:18px;">
      <button class="btn" id="creator-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>
  `;
}
