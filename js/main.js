/* ==========================================================
   main.js — Inicialização: primeira renderização
   ========================================================== */

try{ const sl = localStorage.getItem("valx_lang"); if(sl==="pt"||sl==="en"||sl==="es") state.lang = sl; }catch(e){}
applyConsent();
render();
renderConsent();
ascensaoLoadSaveMeta();

// Links diretos pras páginas legais (ex.: valx/#privacidade), usados também pela Reconstrução.
const LEGAL_HASH = {privacidade:"privacy", privacy:"privacy", termos:"terms", terms:"terms", reembolso:"refund", refund:"refund", cookies:"cookies", acessibilidade:"accessibility", accessibility:"accessibility"};
function openLegalFromHash(){ const k = LEGAL_HASH[(location.hash||"").replace("#","").toLowerCase()]; if(k) openLegal(k); }
openLegalFromHash();
window.addEventListener("hashchange", openLegalFromHash);

// Zoom de pinça liberado (acessibilidade, WCAG 1.4.4). Os zooms acidentais continuam evitados por
// touch-action:manipulation (toque duplo) e fonte de 16px nos campos de texto (foco no iOS).
