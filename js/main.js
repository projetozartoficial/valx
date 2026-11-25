/* ==========================================================
   main.js — Inicialização: primeira renderização
   ========================================================== */

try{ const sl = localStorage.getItem("valx_lang"); if(sl==="pt"||sl==="en"||sl==="es") state.lang = sl; }catch(e){}
applyConsent();
render();
renderConsent();
ascensaoLoadSaveMeta();

// Zoom de pinça liberado (acessibilidade, WCAG 1.4.4). Os zooms acidentais continuam evitados por
// touch-action:manipulation (toque duplo) e fonte de 16px nos campos de texto (foco no iOS).
