/* ==========================================================
   reconstrucao-embed.js — Modo Reconstrução (página própria em /reconstrucao/index.html),
   embutido no build e aberto em tela cheia por cima do jogo.
   ========================================================== */
const RECONSTRUCAO_HTML = "__RECONSTRUCAO__";

function openReconstrucao(){
  if(document.getElementById("recon-overlay")) return;
  const ov = document.createElement("div");
  ov.id = "recon-overlay";
  const langs = [["pt","PT"],["en","EN"],["es","ES"]];
  const backLabel = ()=> state.lang==="en"?"Back to VALX":state.lang==="es"?"Volver a VALX":"Voltar ao VALX";
  ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-label","VALX Reconstrução");
  ov.innerHTML = `<div class="recon-bar"><button class="rules-link" id="recon-close-btn">‹ ${backLabel()}</button>
    <div class="lang-switch">${langs.map(([c,l])=>`<button class="lang-btn ${state.lang===c?"active":""}" data-rl="${c}">${l}</button>`).join("")}</div></div>`;
  const fr = document.createElement("iframe");
  fr.title = "VALX Reconstrução";
  // Google Fonts só entra se a pessoa aceitou no aviso de cookies.
  const fontes = (typeof getConsent==="function" && getConsent()==="accepted") ? '<link rel="stylesheet" href="'+FONTS_URL+'">' : "";
  fr.srcdoc = RECONSTRUCAO_HTML.replace("<head>", "<head><scr"+"ipt>window.VALX_LANG="+JSON.stringify(state.lang)+";</scr"+"ipt>"+fontes);
  ov.appendChild(fr);
  document.body.appendChild(ov);
  document.body.style.overflow = "hidden";
  document.getElementById("recon-close-btn").onclick = closeReconstrucao;
  document.getElementById("recon-close-btn").focus();
  // Esc também fecha quando o foco está dentro do modo (iframe)
  fr.addEventListener("load", ()=>{ try{ fr.contentWindow.document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeReconstrucao(); }); }catch(e){} });
  ov.querySelectorAll("[data-rl]").forEach(b=>{
    b.onclick = ()=>{
      state.lang = b.dataset.rl;
      try{ localStorage.setItem("valx_lang", state.lang); }catch(e){}
      ov.querySelectorAll("[data-rl]").forEach(x=>x.classList.toggle("active", x===b));
      document.getElementById("recon-close-btn").textContent = "‹ " + backLabel();
      try{ fr.contentWindow.setLang(state.lang); }catch(e){}
    };
  });
}
function closeReconstrucao(){
  const ov = document.getElementById("recon-overlay");
  if(ov) ov.remove();
  document.body.style.overflow = "";
  render(); // volta ao início já no idioma escolhido
}
