/* ==========================================================
   legal.js — Padrão Zart: rodapé, aviso de cookies, páginas legais e acessibilidade
   (Política de Privacidade, Termos de Uso, Política de Reembolso e Cookies),
   em PT / EN / ES. Responsável: Grupo Zart.
   ========================================================== */

/* ---------------- SEGURANÇA: texto digitado pelo usuário ---------------- */
// Tudo que a pessoa digita (nome do jogador, apelido) vira só texto: tira os caracteres que
// formariam HTML (< > & " ' `) e os de controle, e limita o tamanho. Assim nada vira código na tela.
function sanitizeUserText(s, max){
  return String(s==null?"":s).replace(/[<>&"'`\u0000-\u001F\u007F]/g, "").replace(/\s+/g," ").slice(0, max||40);
}
// Para exibir com segurança qualquer texto vindo de fora (escapa em vez de remover).
function escapeHTML(s){ return String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function LG(pt,en,es){ return state.lang==="en" ? en : state.lang==="es" ? es : pt; }
const LEGAL_UPDATED = "11/12/2026";
const CONSENT_KEY = "zart_cookie_consent";
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap";
// Dados de contato do Grupo Zart. Sem CPF/CNPJ: o responsável aparece só como "Grupo Zart".
const ZART_RESPONSIBLE = "Grupo Zart";
const ZART_CONTACT_EMAIL = "projetozart@gmail.com";

function lgToFill(){ return `<span class="to-fill">${LG("a preencher","to be filled in","por completar")}</span>`; }
function lgEmailHTML(){ return ZART_CONTACT_EMAIL ? `<a href="mailto:${ZART_CONTACT_EMAIL}">${ZART_CONTACT_EMAIL}</a>` : lgToFill(); }
function lgContactHTML(){
  return `${LG("e-mail","e-mail","correo")}: ${lgEmailHTML()}`;
}

/* ---------------- CONSENTIMENTO (cookies e serviços de terceiros) ---------------- */
// O VALX não usa cookies próprios nem rastreamento. O único serviço de terceiros é o Google Fonts,
// que recebe o IP de quem acessa — por isso ele só carrega DEPOIS que a pessoa aceita.
function getConsent(){ try{ return localStorage.getItem(CONSENT_KEY); }catch(e){ return null; } }
function setConsent(v){
  try{ localStorage.setItem(CONSENT_KEY, v); localStorage.setItem(CONSENT_KEY+"_date", new Date().toISOString()); }catch(e){}
  applyConsent();
}
function applyConsent(){
  const link = document.getElementById("google-fonts-link");
  if(getConsent()==="accepted"){
    if(!link){
      const l = document.createElement("link");
      l.id = "google-fonts-link"; l.rel = "stylesheet"; l.href = FONTS_URL;
      document.head.appendChild(l);
    }
  } else if(link){
    link.remove(); // recusou depois de ter aceitado: as fontes deixam de ser buscadas no Google
  }
}
let consentOpen = false;
function consentBannerHTML(){
  return `
  <section class="consent" role="region" aria-labelledby="consent-title">
    <h2 id="consent-title" class="consent-title">${LG("Cookies e privacidade","Cookies and privacy","Cookies y privacidad")}</h2>
    <p>${LG(
      "O VALX não usa cookies de rastreamento nem anúncios. Só as fontes do site vêm do Google Fonts, que recebe o seu IP. Se você aceitar, carregamos essas fontes; se recusar, usamos as fontes do seu aparelho e o jogo funciona igual.",
      "VALX uses no tracking cookies or ads. Only the site fonts come from Google Fonts, which receives your IP address. If you accept, we load those fonts; if you decline, we use your device's fonts and the game works the same.",
      "VALX no usa cookies de rastreo ni anuncios. Solo las fuentes del sitio vienen de Google Fonts, que recibe tu IP. Si aceptas, cargamos esas fuentes; si rechazas, usamos las fuentes de tu dispositivo y el juego funciona igual.")}
      <button type="button" class="inline-link" data-legal="privacy">${LG("Política de Privacidade","Privacy Policy","Política de Privacidad")}</button></p>
    <div class="consent-actions">
      <button type="button" class="btn" id="consent-accept">${LG("Aceitar","Accept","Aceptar")}</button>
      <button type="button" class="btn secondary" id="consent-reject">${LG("Recusar","Decline","Rechazar")}</button>
    </div>
  </section>`;
}
function renderConsent(){
  const root = document.getElementById("consent-root");
  if(!root) return;
  const show = consentOpen || !getConsent();
  root.innerHTML = show ? consentBannerHTML() : "";
  if(!show) return;
  const done = (v)=>{
    setConsent(v); consentOpen = false; renderConsent();
    announce(v==="accepted" ? LG("Escolha salva: aceito.","Choice saved: accepted.","Elección guardada: aceptado.") : LG("Escolha salva: recusado.","Choice saved: declined.","Elección guardada: rechazado."));
    const main = document.getElementById("app"); if(main) main.focus();
  };
  document.getElementById("consent-accept").onclick = ()=>done("accepted");
  document.getElementById("consent-reject").onclick = ()=>done("rejected");
  root.querySelectorAll("[data-legal]").forEach(b=>b.onclick = ()=>openLegal(b.dataset.legal));
}
function openConsentPrefs(){
  consentOpen = true; renderConsent();
  const b = document.getElementById("consent-accept"); if(b) b.focus();
}

/* ---------------- LEITOR DE TELA E TECLADO ---------------- */
function announce(msg){
  const el = document.getElementById("sr-status");
  if(!el) return;
  el.textContent = "";
  setTimeout(()=>{ el.textContent = msg; }, 30);
}
let lastAnnouncedScreen = null;
// Chamado depois de cada render: avisa a troca de tela e leva o foco pro título dela.
function a11yAfterRender(){
  if(state.screen===lastAnnouncedScreen) return;
  const primeira = lastAnnouncedScreen===null;
  lastAnnouncedScreen = state.screen;
  const h1 = document.querySelector("#app h1");
  if(!h1 || primeira) return;
  h1.setAttribute("tabindex","-1");
  h1.focus({preventScroll:false});
  announce(h1.textContent.trim());
}
const ESC_BACK_SCREENS = ["legal","changelog","rules","history","creator","leilaoSetup","teamselect","selecaoselect","regionalSelect","selvaModeSelect"];
document.addEventListener("keydown", e=>{
  if(e.key!=="Escape") return;
  const recon = document.getElementById("recon-overlay");
  if(recon && typeof closeReconstrucao==="function"){ closeReconstrucao(); return; }
  if(consentOpen && getConsent()){ consentOpen = false; renderConsent(); return; }
  if(ESC_BACK_SCREENS.includes(state.screen)){
    state.screen = state.screen==="legal" && state.legalReturn ? state.legalReturn : "intro";
    render();
  }
});

/* ---------------- RODAPÉ ---------------- */
function updateFooter(){
  const set = (id, html)=>{ const el = document.getElementById(id); if(el) el.innerHTML = html; };
  set("ft-zart", LG("Um projeto do grupo Zart.","A Grupo Zart project.","Un proyecto del grupo Zart."));
  set("ft-resp", `${LG("Responsável","Responsible","Responsable")}: ${ZART_RESPONSIBLE} · ${lgContactHTML()}`);
  const labels = {privacy:LG("Política de Privacidade","Privacy Policy","Política de Privacidad"), terms:LG("Termos de Uso","Terms of Use","Términos de Uso"), refund:LG("Política de Reembolso","Refund Policy","Política de Reembolso"), cookies:LG("Cookies","Cookies","Cookies"), accessibility:LG("Acessibilidade","Accessibility","Accesibilidad")};
  document.querySelectorAll("#site-footer [data-legal]").forEach(b=>{ b.textContent = labels[b.dataset.legal]; b.onclick = ()=>openLegal(b.dataset.legal); });
  const prefs = document.getElementById("cookie-prefs-btn");
  if(prefs){ prefs.textContent = LG("Preferências de cookies","Cookie preferences","Preferencias de cookies"); prefs.onclick = openConsentPrefs; }
  const skip = document.getElementById("skip-link");
  if(skip) skip.textContent = LG("Pular para o conteúdo","Skip to content","Saltar al contenido");
  const vb = document.getElementById("version-badge-btn");
  if(vb) vb.setAttribute("aria-label", LG("Novidades da versão","What's new in this version","Novedades de la versión") + " " + vb.textContent.trim());
}

/* ---------------- PÁGINAS LEGAIS ---------------- */
function openLegal(page){
  if(state.screen!=="legal") state.legalReturn = state.screen;
  state.legalPage = page || "privacy";
  state.screen = "legal";
  consentOpen = false; renderConsent();
  render();
  window.scrollTo(0,0);
}

function legalPages(){
  const E = lgEmailHTML();
  const chaves = `<ul>
      <li><code>valx_lang</code> — ${LG("idioma escolhido","chosen language","idioma elegido")}</li>
      <li><code>valx_ascensao_save_v1</code> — ${LG("carreira salva do Rumo à Ascensão, incluindo o nome que você deu ao seu jogador","saved Road to Ascension career, including the name you gave your player","carrera guardada de Rumbo al Ascenso, incluido el nombre que le diste a tu jugador")}</li>
      <li><code>campaign_history</code> — ${LG("histórico das suas campanhas","your campaign history","historial de tus campañas")}</li>
      <li><code>valx_reconstrucao_v1</code> — ${LG("progresso do modo Reconstrução","Rebuild mode progress","progreso del modo Reconstrucción")}</li>
      <li><code>${CONSENT_KEY}</code> — ${LG("a sua escolha sobre cookies e a data dela","your cookie choice and its date","tu elección sobre cookies y su fecha")}</li>
    </ul>`;
  return {
    privacy:{
      title: LG("Política de Privacidade","Privacy Policy","Política de Privacidad"),
      sections:[
        [LG("Quem é o responsável","Who is responsible","Quién es el responsable"),
         LG(`<p>O VALX, da Zart Jogos, é um projeto do <strong>Grupo Zart</strong>, que é o controlador dos dados tratados neste site, nos termos da Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018). Contato: e-mail ${E}.</p>`,
            `<p>VALX, by Zart Jogos, is a project of <strong>Grupo Zart</strong>, the controller of the data processed on this site under Brazil's General Data Protection Law (LGPD, Law 13,709/2018). Contact: e-mail ${E}.</p>`,
            `<p>VALX, de Zart Jogos, es un proyecto del <strong>Grupo Zart</strong>, responsable de los datos tratados en este sitio según la Ley General de Protección de Datos de Brasil (LGPD, Ley 13.709/2018). Contacto: correo ${E}.</p>`)],
        [LG("Quais dados são tratados e para quê","What data is processed and why","Qué datos se tratan y para qué"),
         LG(`<p><strong>Não pedimos cadastro, não temos formulários que enviam dados e não usamos analytics, pixels nem anúncios.</strong></p>
             <p><strong>1. Dados guardados só no seu aparelho.</strong> Para o jogo funcionar, salvamos no armazenamento local do seu navegador (localStorage):</p>${chaves}
             <p>Esses dados nunca são enviados para o Grupo Zart nem para ninguém. Finalidade: salvar o seu progresso e lembrar suas preferências.</p>
             <p><strong>2. Seu IP, para o Google Fonts (só se você aceitar).</strong> Se você aceitar no aviso de cookies, o navegador baixa as fontes do site dos servidores do Google, que recebem dados técnicos como o seu IP e o navegador usado. Finalidade: exibir as fontes do site.</p>
             <p><strong>3. Dados técnicos de acesso, pela hospedagem.</strong> O site é hospedado no GitHub Pages (GitHub, Inc.), que pode registrar dados técnicos como IP e data do acesso para segurança e funcionamento do serviço. O Grupo Zart não tem acesso a esses registros.</p>`,
            `<p><strong>We ask for no sign-up, have no forms that send data and use no analytics, pixels or ads.</strong></p>
             <p><strong>1. Data kept only on your device.</strong> For the game to work, we save the following in your browser's local storage (localStorage):</p>${chaves}
             <p>This data is never sent to Grupo Zart or anyone else. Purpose: saving your progress and remembering your preferences.</p>
             <p><strong>2. Your IP address, for Google Fonts (only if you accept).</strong> If you accept in the cookie notice, your browser downloads the site fonts from Google's servers, which receive technical data such as your IP address and browser. Purpose: displaying the site fonts.</p>
             <p><strong>3. Technical access data, by the host.</strong> The site is hosted on GitHub Pages (GitHub, Inc.), which may log technical data such as IP address and access time for security and service operation. Grupo Zart has no access to these logs.</p>`,
            `<p><strong>No pedimos registro, no tenemos formularios que envíen datos y no usamos analítica, píxeles ni anuncios.</strong></p>
             <p><strong>1. Datos guardados solo en tu dispositivo.</strong> Para que el juego funcione, guardamos en el almacenamiento local de tu navegador (localStorage):</p>${chaves}
             <p>Estos datos nunca se envían al Grupo Zart ni a nadie. Finalidad: guardar tu progreso y recordar tus preferencias.</p>
             <p><strong>2. Tu IP, para Google Fonts (solo si aceptas).</strong> Si aceptas en el aviso de cookies, el navegador descarga las fuentes del sitio desde los servidores de Google, que reciben datos técnicos como tu IP y el navegador. Finalidad: mostrar las fuentes del sitio.</p>
             <p><strong>3. Datos técnicos de acceso, por el alojamiento.</strong> El sitio está alojado en GitHub Pages (GitHub, Inc.), que puede registrar datos técnicos como IP y fecha de acceso por seguridad y funcionamiento del servicio. El Grupo Zart no tiene acceso a esos registros.</p>`)],
        [LG("Base legal (LGPD)","Legal basis (LGPD)","Base legal (LGPD)"),
         LG(`<ul><li>Dados no seu aparelho: ficam sob o seu controle e não são tratados pelo Grupo Zart. O armazenamento local é estritamente necessário para recursos que você pediu (salvar o jogo, lembrar o idioma).</li>
             <li>Google Fonts: <strong>consentimento</strong> (art. 7º, I), dado no aviso de cookies e revogável a qualquer momento.</li>
             <li>Registros da hospedagem: <strong>legítimo interesse</strong> (art. 7º, IX), para segurança e funcionamento do site.</li></ul>`,
            `<ul><li>Data on your device: stays under your control and is not processed by Grupo Zart. Local storage is strictly necessary for features you asked for (saving the game, remembering the language).</li>
             <li>Google Fonts: <strong>consent</strong> (art. 7, I), given in the cookie notice and revocable at any time.</li>
             <li>Hosting logs: <strong>legitimate interest</strong> (art. 7, IX), for site security and operation.</li></ul>`,
            `<ul><li>Datos en tu dispositivo: quedan bajo tu control y el Grupo Zart no los trata. El almacenamiento local es estrictamente necesario para funciones que pediste (guardar la partida, recordar el idioma).</li>
             <li>Google Fonts: <strong>consentimiento</strong> (art. 7, I), dado en el aviso de cookies y revocable en cualquier momento.</li>
             <li>Registros del alojamiento: <strong>interés legítimo</strong> (art. 7, IX), para la seguridad y el funcionamiento del sitio.</li></ul>`)],
        [LG("Com quem compartilhamos","Who we share with","Con quién compartimos"),
         LG(`<p>Não vendemos nem compartilhamos dados. Os únicos terceiros envolvidos são o <strong>Google</strong> (Google Fonts, só com o seu aceite; veja a <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política do Google</a>) e o <strong>GitHub</strong> (hospedagem; veja a <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">política do GitHub</a>). Ambos podem tratar dados fora do Brasil, sob as próprias políticas. O botão de compartilhar abre o X só quando você toca nele, e o que for publicado lá é você quem decide.</p>`,
            `<p>We do not sell or share data. The only third parties involved are <strong>Google</strong> (Google Fonts, only with your consent; see <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's policy</a>) and <strong>GitHub</strong> (hosting; see <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub's policy</a>). Both may process data outside Brazil under their own policies. The share button opens X only when you tap it, and what gets posted there is up to you.</p>`,
            `<p>No vendemos ni compartimos datos. Los únicos terceros involucrados son <strong>Google</strong> (Google Fonts, solo con tu consentimiento; consulta la <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política de Google</a>) y <strong>GitHub</strong> (alojamiento; consulta la <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">política de GitHub</a>). Ambos pueden tratar datos fuera de Brasil según sus propias políticas. El botón de compartir abre X solo cuando lo tocas, y lo que se publique allí lo decides tú.</p>`)],
        [LG("Por quanto tempo","How long","Por cuánto tiempo"),
         LG(`<p>Os dados no seu aparelho ficam até você apagá-los (limpando os dados do site no navegador). A sua escolha sobre cookies fica guardada até você mudá-la. Google e GitHub guardam os próprios registros pelos prazos das políticas deles.</p>`,
            `<p>Data on your device stays until you delete it (by clearing the site data in your browser). Your cookie choice is kept until you change it. Google and GitHub keep their own logs for the periods set in their policies.</p>`,
            `<p>Los datos en tu dispositivo quedan hasta que los borres (limpiando los datos del sitio en el navegador). Tu elección sobre cookies se guarda hasta que la cambies. Google y GitHub guardan sus propios registros durante los plazos de sus políticas.</p>`)],
        [LG("Seus direitos e como exercê-los","Your rights and how to use them","Tus derechos y cómo ejercerlos"),
         LG(`<p>Pela LGPD (art. 18) você pode pedir: confirmação de que tratamos seus dados, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre com quem compartilhamos, e revogar o consentimento.</p>
             <ul><li><strong>Dados no seu aparelho:</strong> você mesmo acessa, corrige ou apaga, limpando os dados do site no navegador.</li>
             <li><strong>Consentimento do Google Fonts:</strong> mude quando quiser em "Preferências de cookies", no rodapé.</li>
             <li><strong>Qualquer outro pedido:</strong> escreva para o e-mail ${E}. Respondemos em até 15 dias.</li></ul>
             <p>Você também pode reclamar à Autoridade Nacional de Proteção de Dados (<a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">ANPD</a>).</p>`,
            `<p>Under the LGPD (art. 18) you may request: confirmation that we process your data, access, correction, anonymization, blocking or deletion, portability, information on who we share with, and withdrawal of consent.</p>
             <ul><li><strong>Data on your device:</strong> you access, correct or delete it yourself by clearing the site data in your browser.</li>
             <li><strong>Google Fonts consent:</strong> change it anytime under "Cookie preferences" in the footer.</li>
             <li><strong>Any other request:</strong> write to ${E}. We reply within 15 days.</li></ul>
             <p>You may also file a complaint with Brazil's National Data Protection Authority (<a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">ANPD</a>).</p>`,
            `<p>Según la LGPD (art. 18) puedes pedir: confirmación de que tratamos tus datos, acceso, corrección, anonimización, bloqueo o eliminación, portabilidad, información sobre con quién compartimos, y revocar el consentimiento.</p>
             <ul><li><strong>Datos en tu dispositivo:</strong> tú mismo los accedes, corriges o borras limpiando los datos del sitio en el navegador.</li>
             <li><strong>Consentimiento de Google Fonts:</strong> cámbialo cuando quieras en "Preferencias de cookies", en el pie de página.</li>
             <li><strong>Cualquier otro pedido:</strong> escribe a ${E}. Respondemos en hasta 15 días.</li></ul>
             <p>También puedes reclamar ante la Autoridad Nacional de Protección de Datos de Brasil (<a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">ANPD</a>).</p>`)],
        [LG("Crianças e adolescentes","Children and teens","Niños y adolescentes"),
         LG(`<p>O VALX não pede nem coleta dados de ninguém, de nenhuma idade. Os nomes digitados no jogo ficam só no aparelho.</p>`,
            `<p>VALX does not ask for or collect data from anyone, of any age. Names typed in the game stay on the device.</p>`,
            `<p>VALX no pide ni recopila datos de nadie, de ninguna edad. Los nombres escritos en el juego quedan solo en el dispositivo.</p>`)],
        [LG("Mudanças nesta política","Changes to this policy","Cambios en esta política"),
         LG(`<p>Se esta política mudar, a data no topo é atualizada. Se um dia o site passar a coletar dados, isso será avisado antes.</p>`,
            `<p>If this policy changes, the date at the top is updated. If the site ever starts collecting data, you will be told beforehand.</p>`,
            `<p>Si esta política cambia, se actualiza la fecha de arriba. Si algún día el sitio empieza a recopilar datos, se avisará antes.</p>`)]
      ]
    },
    terms:{
      title: LG("Termos de Uso","Terms of Use","Términos de Uso"),
      sections:[
        [LG("O serviço","The service","El servicio"),
         LG(`<p>O VALX, da Zart Jogos, é um jogo de simulação gratuito, feito por fãs e sem fins lucrativos, mantido pelo Grupo Zart. Ao usar o site você concorda com estes termos.</p>`,
            `<p>VALX, by Zart Jogos, is a free, non-profit, fan-made simulation game run by Grupo Zart. By using the site you agree to these terms.</p>`,
            `<p>VALX, de Zart Jogos, es un juego de simulación gratuito, hecho por fans y sin fines de lucro, mantenido por el Grupo Zart. Al usar el sitio aceptas estos términos.</p>`)],
        [LG("Marcas de terceiros e nomes reais","Third-party trademarks and real names","Marcas de terceros y nombres reales"),
         LG(`<p>VALX foi criado sob a política "Legal Jibber Jabber" da Riot Games, usando recursos de propriedade da Riot Games. A Riot Games não endossa nem patrocina este projeto. VALORANT e VCT são marcas da Riot Games. O VALX não tem ligação oficial com a Riot Games, a VCT, os jogadores, técnicos ou organizações citados.</p>
             <p>Nomes de jogadores, técnicos e organizações aparecem como homenagem num jogo de simulação. Atributos, overalls e resultados são estimativas fictícias, não estatísticas oficiais. Quem quiser ser removido ou corrigido pode pedir pelo contato do rodapé.</p>`,
            `<p>VALX was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project. VALORANT and VCT are trademarks of Riot Games. VALX has no official connection to Riot Games, the VCT, or the players, coaches or organizations mentioned.</p>
             <p>Names of players, coaches and organizations appear as a tribute in a simulation game. Attributes, overalls and results are fictional estimates, not official statistics. Anyone who wants to be removed or corrected can ask through the contact in the footer.</p>`,
            `<p>VALX fue creado bajo la política "Legal Jibber Jabber" de Riot Games, usando recursos propiedad de Riot Games. Riot Games no respalda ni patrocina este proyecto. VALORANT y VCT son marcas de Riot Games. VALX no tiene vínculo oficial con Riot Games, la VCT ni los jugadores, entrenadores u organizaciones mencionados.</p>
             <p>Los nombres de jugadores, entrenadores y organizaciones aparecen como homenaje en un juego de simulación. Atributos, overalls y resultados son estimaciones ficticias, no estadísticas oficiales. Quien quiera ser eliminado o corregido puede pedirlo por el contacto del pie de página.</p>`)],
        [LG("Uso permitido","Permitted use","Uso permitido"),
         LG(`<ul><li>Uso pessoal e para diversão.</li><li>Os resultados são simulados e envolvem sorte: não são previsões e não devem ser usados para apostas.</li><li>Não é permitido copiar ou revender o jogo para fins comerciais, nem usar o site para prejudicar outras pessoas ou o próprio serviço.</li></ul>`,
            `<ul><li>Personal use, for fun.</li><li>Results are simulated and involve luck: they are not predictions and must not be used for betting.</li><li>You may not copy or resell the game for commercial purposes, or use the site to harm other people or the service itself.</li></ul>`,
            `<ul><li>Uso personal y para diversión.</li><li>Los resultados son simulados e involucran suerte: no son predicciones y no deben usarse para apuestas.</li><li>No está permitido copiar o revender el juego con fines comerciales, ni usar el sitio para perjudicar a otras personas o al propio servicio.</li></ul>`)],
        [LG("Conteúdo do site","Site content","Contenido del sitio"),
         LG(`<p>O código, os textos, o desenho da coroa e o ícone do site são do Grupo Zart. As bandeiras são desenhos próprios em SVG. As fontes (Chakra Petch, IBM Plex Sans e JetBrains Mono) são de licença livre (SIL Open Font License), carregadas do Google Fonts só com o seu aceite.</p>`,
            `<p>The code, texts, crown design and site icon belong to Grupo Zart. Flags are original SVG drawings. The fonts (Chakra Petch, IBM Plex Sans and JetBrains Mono) are freely licensed (SIL Open Font License), loaded from Google Fonts only with your consent.</p>`,
            `<p>El código, los textos, el diseño de la corona y el ícono del sitio son del Grupo Zart. Las banderas son dibujos propios en SVG. Las fuentes (Chakra Petch, IBM Plex Sans y JetBrains Mono) tienen licencia libre (SIL Open Font License) y se cargan desde Google Fonts solo con tu consentimiento.</p>`)],
        [LG("Sem garantias","No warranties","Sin garantías"),
         LG(`<p>O jogo é oferecido "como está". Ele pode ficar fora do ar, mudar ou ter erros. Saves locais podem se perder se o navegador apagar os dados do site. Nada disso afasta os direitos que o Código de Defesa do Consumidor garante a você.</p>`,
            `<p>The game is provided "as is". It may go offline, change or have bugs. Local saves may be lost if the browser clears site data. None of this limits the rights Brazil's Consumer Protection Code gives you.</p>`,
            `<p>El juego se ofrece "tal cual". Puede quedar fuera de línea, cambiar o tener errores. Las partidas guardadas pueden perderse si el navegador borra los datos del sitio. Nada de esto limita los derechos que te da el Código de Defensa del Consumidor de Brasil.</p>`)],
        [LG("Links externos","External links","Enlaces externos"),
         LG(`<p>Alguns links levam a sites de terceiros (X, Google, GitHub, ANPD), como o botão de compartilhar e o perfil do criador no X. Eles têm regras próprias. O VALX não tem links de afiliado nem patrocinados.</p>`,
            `<p>Some links lead to third-party sites (X, Google, GitHub, ANPD), such as the share button and the creator's X profile, which have their own rules. VALX has no affiliate or sponsored links.</p>`,
            `<p>Algunos enlaces llevan a sitios de terceros (X, Google, GitHub, ANPD), como el botón de compartir y el perfil del creador en X, con reglas propias. VALX no tiene enlaces de afiliado ni patrocinados.</p>`)],
        [LG("Mudanças e lei aplicável","Changes and governing law","Cambios y ley aplicable"),
         LG(`<p>Estes termos podem mudar, e a data no topo é atualizada quando isso acontecer. Vale a lei brasileira. Em caso de disputa, vale o foro do seu domicílio, como prevê o Código de Defesa do Consumidor.</p>`,
            `<p>These terms may change, and the date at the top is updated when they do. Brazilian law applies. Any dispute goes to the courts of your place of residence, as the Consumer Protection Code provides.</p>`,
            `<p>Estos términos pueden cambiar y la fecha de arriba se actualiza cuando eso ocurra. Rige la ley brasileña. En caso de disputa, vale el fuero de tu domicilio, como prevé el Código de Defensa del Consumidor.</p>`)],
        [LG("Contato","Contact","Contacto"),
         LG(`<p>Responsável: ${ZART_RESPONSIBLE} · ${lgContactHTML()}</p>`, `<p>Responsible: ${ZART_RESPONSIBLE} · ${lgContactHTML()}</p>`, `<p>Responsable: ${ZART_RESPONSIBLE} · ${lgContactHTML()}</p>`)]
      ]
    },
    refund:{
      title: LG("Política de Reembolso","Refund Policy","Política de Reembolso"),
      sections:[
        [LG("O VALX é gratuito","VALX is free","VALX es gratuito"),
         LG(`<p>Hoje o VALX não vende nada: não há compras, assinaturas, itens pagos nem doações pelo site. Por isso não existe cobrança a cancelar nem valor a reembolsar.</p>`,
            `<p>Today VALX sells nothing: there are no purchases, subscriptions, paid items or donations on the site. So there is no charge to cancel and nothing to refund.</p>`,
            `<p>Hoy VALX no vende nada: no hay compras, suscripciones, artículos de pago ni donaciones en el sitio. Por eso no hay cobro que cancelar ni importe que reembolsar.</p>`)],
        [LG("Se um dia houver vendas","If sales are ever added","Si algún día hay ventas"),
         LG(`<p>Se o Grupo Zart passar a vender algo pelo site, você poderá desistir da compra em até <strong>7 dias</strong> a partir da compra ou do recebimento, sem precisar dar motivo, e receber de volta tudo o que pagou, com correção (direito de arrependimento, art. 49 do Código de Defesa do Consumidor). Esta página será atualizada antes de qualquer venda, com o passo a passo para pedir o cancelamento.</p>`,
            `<p>If Grupo Zart ever sells anything on the site, you will be able to cancel within <strong>7 days</strong> of the purchase or delivery, without giving a reason, and get back everything you paid, adjusted for inflation (right of withdrawal, art. 49 of Brazil's Consumer Protection Code). This page will be updated before any sale, with the steps to request a cancellation.</p>`,
            `<p>Si el Grupo Zart llega a vender algo en el sitio, podrás desistir de la compra en hasta <strong>7 días</strong> desde la compra o la entrega, sin dar motivo, y recibir de vuelta todo lo que pagaste, actualizado (derecho de arrepentimiento, art. 49 del Código de Defensa del Consumidor de Brasil). Esta página se actualizará antes de cualquier venta, con los pasos para pedir la cancelación.</p>`)],
        [LG("Contato","Contact","Contacto"),
         LG(`<p>Dúvidas: ${lgContactHTML()}.</p>`, `<p>Questions: ${lgContactHTML()}.</p>`, `<p>Dudas: ${lgContactHTML()}.</p>`)]
      ]
    },
    accessibility:{
      title: LG("Acessibilidade","Accessibility","Accesibilidad"),
      sections:[
        [LG("Nosso compromisso","Our commitment","Nuestro compromiso"),
         LG(`<p>O Grupo Zart busca que o VALX possa ser jogado por todo mundo, seguindo como referência as diretrizes WCAG 2.1, nível AA.</p>`,
            `<p>Grupo Zart aims for VALX to be playable by everyone, using the WCAG 2.1 level AA guidelines as a reference.</p>`,
            `<p>El Grupo Zart busca que VALX pueda jugarlo todo el mundo, usando como referencia las pautas WCAG 2.1, nivel AA.</p>`)],
        [LG("O que já funciona","What already works","Lo que ya funciona"),
         LG(`<ul><li>Tudo pode ser jogado só com o teclado (Tab, Enter e Esc pra voltar), com o foco sempre visível.</li><li>Link "Pular para o conteúdo" no começo da página.</li><li>Leitores de tela recebem o aviso de cada troca de tela e dos resultados importantes.</li><li>Textos com contraste mínimo de 4,5:1 e zoom do navegador liberado.</li><li>Bandeiras e ícones têm nome pro leitor de tela, e os decorativos são ignorados.</li></ul>`,
            `<ul><li>Everything can be played with the keyboard alone (Tab, Enter and Esc to go back), with focus always visible.</li><li>A "Skip to content" link at the top of the page.</li><li>Screen readers are told about each screen change and important results.</li><li>Text has at least 4.5:1 contrast, and browser zoom is allowed.</li><li>Flags and icons have names for screen readers; decorative ones are skipped.</li></ul>`,
            `<ul><li>Todo se puede jugar solo con el teclado (Tab, Enter y Esc para volver), con el foco siempre visible.</li><li>Enlace "Saltar al contenido" al inicio de la página.</li><li>Los lectores de pantalla reciben el aviso de cada cambio de pantalla y de los resultados importantes.</li><li>Textos con contraste mínimo de 4,5:1 y zoom del navegador permitido.</li><li>Banderas e íconos tienen nombre para el lector de pantalla; los decorativos se ignoran.</li></ul>`)],
        [LG("Limitações conhecidas","Known limitations","Limitaciones conocidas"),
         LG(`<p>O card de imagem que você baixa na Reconstrução é uma imagem: as mesmas informações aparecem em texto na tela antes do download. A barra de tempo do Leilão também mostra o tempo restante em texto.</p>`,
            `<p>The image card you download in Rebuild mode is a picture: the same information is shown as text on screen before the download. The Auction timer bar also shows the time left as text.</p>`,
            `<p>La tarjeta de imagen que descargas en Reconstrucción es una imagen: la misma información aparece en texto en la pantalla antes de la descarga. La barra de tiempo de la Subasta también muestra el tiempo restante en texto.</p>`)],
        [LG("Encontrou uma barreira?","Found a barrier?","¿Encontraste una barrera?"),
         LG(`<p>Conte pra gente o que aconteceu e em qual tela: ${lgContactHTML()}. Respondemos em até 15 dias.</p>`,
            `<p>Tell us what happened and on which screen: ${lgContactHTML()}. We reply within 15 days.</p>`,
            `<p>Cuéntanos qué pasó y en qué pantalla: ${lgContactHTML()}. Respondemos en hasta 15 días.</p>`)]
      ]
    },
    cookies:{
      title: LG("Cookies e armazenamento local","Cookies and local storage","Cookies y almacenamiento local"),
      sections:[
        [LG("O que usamos","What we use","Qué usamos"),
         LG(`<p>O VALX <strong>não usa cookies</strong> próprios, nem cookies de rastreamento, publicidade ou analytics. Usamos o armazenamento local do navegador, só para recursos que você mesmo usa:</p>${chaves}<p>Isso é necessário para o jogo funcionar e não sai do seu aparelho.</p>`,
            `<p>VALX uses <strong>no cookies</strong> of its own, and no tracking, advertising or analytics cookies. We use the browser's local storage only for features you use yourself:</p>${chaves}<p>This is needed for the game to work and never leaves your device.</p>`,
            `<p>VALX <strong>no usa cookies</strong> propias, ni cookies de rastreo, publicidad o analítica. Usamos el almacenamiento local del navegador solo para funciones que tú usas:</p>${chaves}<p>Esto es necesario para que el juego funcione y no sale de tu dispositivo.</p>`)],
        [LG("Serviço opcional: Google Fonts","Optional service: Google Fonts","Servicio opcional: Google Fonts"),
         LG(`<p>As fontes do site vêm do Google Fonts, que recebe o seu IP. Elas só carregam se você <strong>aceitar</strong> no aviso. Se recusar, o jogo usa as fontes do seu aparelho e funciona igual.</p>`,
            `<p>The site fonts come from Google Fonts, which receives your IP address. They only load if you <strong>accept</strong> in the notice. If you decline, the game uses your device's fonts and works the same.</p>`,
            `<p>Las fuentes del sitio vienen de Google Fonts, que recibe tu IP. Solo se cargan si <strong>aceptas</strong> en el aviso. Si rechazas, el juego usa las fuentes de tu dispositivo y funciona igual.</p>`)],
        [LG("Sua escolha","Your choice","Tu elección"),
         LG(`<p>Escolha atual: <strong>${getConsent()==="accepted"?"aceito":getConsent()==="rejected"?"recusado":"ainda não escolhida"}</strong>. Você pode mudar a qualquer momento:</p><p><button type="button" class="btn secondary" id="legal-consent-btn">Preferências de cookies</button></p>`,
            `<p>Current choice: <strong>${getConsent()==="accepted"?"accepted":getConsent()==="rejected"?"declined":"not chosen yet"}</strong>. You can change it anytime:</p><p><button type="button" class="btn secondary" id="legal-consent-btn">Cookie preferences</button></p>`,
            `<p>Elección actual: <strong>${getConsent()==="accepted"?"aceptado":getConsent()==="rejected"?"rechazado":"aún sin elegir"}</strong>. Puedes cambiarla en cualquier momento:</p><p><button type="button" class="btn secondary" id="legal-consent-btn">Preferencias de cookies</button></p>`)]
      ]
    }
  };
}

// Todo link que leva pra outro site ganha a seta ↗ e o aviso "abre outro site em nova aba".
function lgMarkExternal(html){
  const aviso = LG("(abre outro site em nova aba)","(opens another site in a new tab)","(abre otro sitio en una pestaña nueva)");
  return html.replace(/(<a [^>]*target="_blank"[^>]*>)(.*?)<\/a>/g, `$1$2<span aria-hidden="true"> ↗</span><span class="sr-only"> ${aviso}</span></a>`);
}
function legalHTML(){
  const pages = legalPages();
  const key = pages[state.legalPage] ? state.legalPage : "privacy";
  const pg = pages[key];
  const tabs = ["privacy","terms","refund","cookies","accessibility"].map(k=>`<button type="button" class="legal-tab ${k===key?"active":""}" data-legal="${k}" ${k===key?'aria-current="page"':""}>${pages[k].title}</button>`).join("");
  return `
  <div class="panel angle">
    <nav class="legal-tabs" aria-label="${LG("Páginas legais","Legal pages","Páginas legales")}">${tabs}</nav>
    <h1 class="hero" style="font-size:24px;">${pg.title}</h1>
    <p class="muted mono" style="font-size:11px;margin:-4px 0 14px;">${LG("Atualizada em","Updated on","Actualizada el")} ${LEGAL_UPDATED} · ${LG("Responsável","Responsible","Responsable")}: ${ZART_RESPONSIBLE}</p>
    ${pg.sections.map(([h,b])=>`<section class="rules-section legal-section"><h2>${h}</h2>${lgMarkExternal(b)}</section>`).join("")}
    <div class="btn-row" style="margin-top:6px;">
      <button class="btn" id="legal-back-btn">${t("rulesBackBtn")}</button>
    </div>
  </div>`;
}

function legalAttachHandlers(){
  document.querySelectorAll("#app [data-legal]").forEach(b=>b.onclick = ()=>openLegal(b.dataset.legal));
  const back = document.getElementById("legal-back-btn");
  if(back) back.onclick = ()=>{ state.screen = state.legalReturn && state.legalReturn!=="legal" ? state.legalReturn : "intro"; render(); };
  const cb = document.getElementById("legal-consent-btn"); if(cb) cb.onclick = openConsentPrefs;
}
