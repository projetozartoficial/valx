/* ==========================================================
   i18n do modo Reconstrução — português (original), inglês e espanhol.
   Traduz o DOM (textos e atributos), o cartão em canvas e os textos de compartilhar.
   O idioma vem de window.VALX_LANG e pode ser trocado em tempo real com setLang().
   ========================================================== */
(function(){
  let LANG = window.VALX_LANG || "pt";

  // [en, es] — chave em minúsculas (a caixa do texto original é preservada na saída)
  const D = {
    // funções, tags, regiões
    "duelista":["Duelist","Duelista"], "iniciador":["Initiator","Iniciador"], "controlador":["Controller","Controlador"], "sentinela":["Sentinel","Centinela"],
    "mira monstra":["Aim Monster","Mira Monstruo"], "utilidade":["Utility","Utilidad"],
    "campeão mundial":["World Champion","Campeón Mundial"], "campeão regional":["Regional Champion","Campeón Regional"],
    "américas":["Americas","Américas"], "pacífico":["Pacific","Pacífico"],
    // orçamentos
    "cinto apertado":["Tight belt","Cinturón apretado"], "a diretoria cortou gastos. venda antes de comprar.":["The board cut spending. Sell before you buy.","La directiva recortó gastos. Vende antes de comprar."],
    "equilibrado":["Balanced","Equilibrado"], "dá pra trazer um ou dois nomes fortes.":["You can bring in one or two big names.","Puedes traer uno o dos nombres fuertes."],
    "projeto ambicioso":["Ambitious project","Proyecto ambicioso"], "investimento pesado pra brigar pelo champions.":["Heavy investment to fight for the Champions title.","Inversión fuerte para pelear por el Champions."],
    "sem teto":["No cap","Sin tope"], "dinheiro infinito. monte o super time dos sonhos.":["Infinite money. Build the dream super team.","Dinero infinito. Arma el súper equipo de tus sueños."],
    // barra superior
    "reconstrução":["Rebuild","Reconstrucción"], "início":["Start","Inicio"], "organização":["Organization","Organización"], "orçamento":["Budget","Presupuesto"],
    "elenco 2027":["2027 Roster","Plantel 2027"], "mercado":["Market","Mercado"], "card":["Card","Tarjeta"], "meus planos":["My plans","Mis planes"],
    "temporada":["Season","Temporada"], "partida":["Match","Partida"], "resultado":["Result","Resultado"], "fim da temporada":["End of season","Fin de la temporada"],
    // início
    "temporada vct 2027":["VCT 2027 Season","Temporada VCT 2027"], "reconstrua seu time.":["Rebuild your team.","Reconstruye tu equipo."],
    "escolha uma organização, defina o orçamento e decida quem fica, quem sai e quem chega. no fim, o elenco ideal de 2027 vira card.":["Pick an organization, set the budget and decide who stays, who goes and who arrives. At the end, the ideal 2027 roster becomes a card.","Elige una organización, define el presupuesto y decide quién se queda, quién sale y quién llega. Al final, el plantel ideal de 2027 se vuelve una tarjeta."],
    "reconstruir":["Rebuild","Reconstruir"],
    "defina o orçamento: do cinto apertado ao sem teto.":["Set the budget: from tight belt to no cap.","Define el presupuesto: del cinturón apretado al sin tope."],
    "venda, contrate e troque o técnico. química, composição e força são as mesmas do valx.":["Sell, sign and swap the coach. Chemistry, composition and power work just like in VALX.","Vende, ficha y cambia al entrenador. Química, composición y fuerza son las mismas de VALX."],
    "veja onde seu time ficaria no território e baixe o card.":["See where your team would finish in the territory and download the card.","Mira dónde quedaría tu equipo en el territorio y descarga la tarjeta."],
    "ratings e valores de mercado são estimativas de fã para fins de jogo, não números oficiais. projeto de fã, sem vínculo com a riot games.":["Ratings and market values are fan estimates for gameplay purposes, not official numbers. Fan project, not affiliated with Riot Games.","Los ratings y valores de mercado son estimaciones de fans para fines de juego, no números oficiales. Proyecto de fans, sin vínculo con Riot Games."],
    // território / org
    "qual território?":["Which territory?","¿Qué territorio?"], "escolha o território da organização que você vai reconstruir.":["Choose the territory of the organization you will rebuild.","Elige el territorio de la organización que vas a reconstruir."],
    "voltar":["Back","Volver"], "escolha a organização. times com vagas em aberto (ex.: 3/5) já começam precisando de reforço.":["Choose the organization. Teams with open slots (e.g. 3/5) start out needing reinforcements.","Elige la organización. Los equipos con vacantes (ej.: 3/5) ya empiezan necesitando refuerzos."],
    "franquias vct":["VCT Franchises","Franquicias VCT"], "challengers e game changers":["Challengers and Game Changers","Challengers y Game Changers"],
    "trocar território":["Change territory","Cambiar territorio"],
    // orçamento
    "quanto a diretoria liberou?":["How much did the board approve?","¿Cuánto liberó la directiva?"], "o elenco atual vale cerca de":["The current roster is worth about","El plantel actual vale cerca de"],
    "no mercado. vender alguém devolve 70% do valor; agente livre custa só 35%.":["on the market. Selling someone returns 70% of the value; a free agent costs only 35%.","en el mercado. Vender a alguien devuelve el 70% del valor; un agente libre cuesta solo el 35%."],
    // montagem
    "saldo":["Balance","Saldo"], "força":["Power","Fuerza"], "previsão":["Forecast","Previsión"],
    "escalação 2027":["2027 Lineup","Alineación 2027"], "head coach":["Head Coach","Head Coach"], "assistente":["Assistant","Asistente"],
    "vaga aberta":["Open slot","Vacante"], "toque para contratar":["tap to sign","toca para fichar"], "sem técnico":["No coach","Sin entrenador"],
    "fica":["Stays","Se queda"], "abrir mercado":["Open market","Abrir mercado"], "finalizar e gerar card":["Finish and create card","Finalizar y crear tarjeta"],
    "▶ jogar a temporada 2027":["▶ Play the 2027 season","▶ Jugar la temporada 2027"], "banco":["Bench","Banco"], "não conta na força":["doesn't count toward power","no cuenta en la fuerza"],
    "reserva":["Bench","Reserva"], "ninguém no banco.":["Nobody on the bench.","Nadie en el banco."], "saíram":["Left","Salieron"], "técnico":["coach","entrenador"],
    "dispensado":["released","despedido"], "desfazer":["undo","deshacer"], "ninguém saiu ainda.":["Nobody has left yet.","Nadie ha salido todavía."],
    "força valx":["VALX power","fuerza VALX"], "os rivais já aparecem sem os jogadores e técnicos que você tirou deles.":["Rivals already appear without the players and coaches you took from them.","Los rivales ya aparecen sin los jugadores y entrenadores que les quitaste."],
    "mudar orçamento":["Change budget","Cambiar presupuesto"], "recomeçar do elenco original":["Restart from the original roster","Reiniciar con el plantel original"],
    // folha de ações
    "procurar substituto no mercado":["Search the market for a replacement","Buscar un reemplazo en el mercado"], "mandar pro banco":["Send to the bench","Mandar al banco"],
    "assistente técnico":["Assistant coach","Asistente técnico"], "trocar no mercado de técnicos":["Swap in the coach market","Cambiar en el mercado de entrenadores"],
    "dispensar":["Release","Despedir"], "procurar no mercado de técnicos":["Search the coach market","Buscar en el mercado de entrenadores"],
    "volta de graça":["returns for free","vuelve gratis"], "de graça":["free","gratis"], "contratar para o banco":["Sign to the bench","Fichar para el banco"], "cancelar":["Cancel","Cancelar"],
    // mercado
    "mercado de técnicos":["Coach market","Mercado de entrenadores"], "procurando:":["Searching:","Buscando:"],
    "todas":["All","Todas"], "todos":["All","Todos"], "agentes livres":["Free agents","Agentes libres"], "maior buff":["Highest buff","Mayor buff"], "maior ovr":["Highest OVR","Mayor OVR"],
    "mais barato":["Cheapest","Más barato"], "custo-benefício":["Best value","Mejor relación calidad-precio"], "cabe no saldo":["Fits the balance","Cabe en el saldo"],
    "voltar pro elenco":["Back to roster","Volver al plantel"], "ninguém encontrado com esses filtros.":["Nobody found with these filters.","Nadie encontrado con esos filtros."],
    "sem time":["No team","Sin equipo"], "grátis":["free","gratis"], "era do seu time":["was on your team","era de tu equipo"],
    "agente livre":["free agent","agente libre"], "mostrar mais":["Show more","Mostrar más"],
    // final / planos
    "gerando card…":["creating card…","creando tarjeta…"], "baixar card":["Download card","Descargar tarjeta"], "postar no x":["Post on X","Publicar en X"], "copiar texto":["Copy text","Copiar texto"],
    "voltar aos planos":["Back to plans","Volver a los planes"], "editar este plano":["Edit this plan","Editar este plan"], "voltar e editar":["Back and edit","Volver y editar"],
    "▶ jogar a temporada 2027 com esse elenco":["▶ Play the 2027 season with this roster","▶ Jugar la temporada 2027 con este plantel"],
    "elencos que você finalizou. ficam salvos neste navegador.":["Rosters you finished. They are saved in this browser.","Plantels que terminaste. Se guardan en este navegador."],
    "ver card":["View card","Ver tarjeta"], "apagar":["Delete","Borrar"], "nenhum plano finalizado ainda.":["No finished plans yet.","Ningún plan terminado todavía."], "reconstruir um time":["Rebuild a team","Reconstruir un equipo"],
    // temporada
    "franquia vct":["VCT franchise","Franquicia VCT"], "challengers: precisa passar pelo open qualifier":["Challengers: must get through the Open Qualifier","Challengers: debe pasar por el Open Qualifier"],
    "pontos":["Points","Puntos"], "no território":["In territory","En el territorio"], "títulos":["Titles","Títulos"], "etapa":["Stage","Etapa"], "calendário":["Calendar","Calendario"],
    "território":["Territory","Territorio"], "internacional":["International","Internacional"], "mundial":["World","Mundial"],
    "12 times":["12 teams","12 equipos"], "2 grupos de 6 + playoffs":["2 groups of 6 + playoffs","2 grupos de 6 + playoffs"],
    "esports world cup":["Esports World Cup","Esports World Cup"], "campeões do kickoff e da cup 1 + qualificatória":["Kickoff and Cup 1 champions + qualifier","campeones del Kickoff y de la Cup 1 + clasificatoria"],
    "o campeão garante vaga no champions":["the champion secures a Champions spot","el campeón asegura cupo en el Champions"],
    "top 3 em pontos de cada território + campeão da cup 2":["top 3 in points from each territory + Cup 2 champion","top 3 en puntos de cada territorio + campeón de la Cup 2"],
    "campeão":["Champion","Campeón"], "vice":["Runner-up","Subcampeón"], "não classificado":["Not qualified","No clasificado"], "próxima":["Next","Próxima"],
    "ver resumo da temporada":["See season summary","Ver resumen de la temporada"], "top 3 + campeão da cup 2 vão ao champions":["top 3 + Cup 2 champion go to the Champions","top 3 + campeón de la Cup 2 van al Champions"],
    "abandonar temporada e voltar ao elenco":["Abandon season and go back to roster","Abandonar la temporada y volver al plantel"],
    "qualificatória":["Qualifier","Clasificatoria"], "última chance":["Last chance","Última oportunidad"],
    // partida
    "playoffs":["Playoffs","Playoffs"], "chave":["Bracket","Llave"], "tabela":["Table","Tabla"],
    "1ª rodada":["Round 1","Ronda 1"], "2ª rodada":["Round 2","Ronda 2"], "3ª rodada":["Round 3","Ronda 3"], "4ª rodada":["Round 4","Ronda 4"],
    "quartas":["Quarterfinal","Cuartos"], "semifinal":["Semifinal","Semifinal"], "final":["Final","Final"], "grande final":["Grand Final","Gran Final"],
    "abertura":["Opening","Apertura"], "jogo dos vencedores":["Winners' match","Partido de ganadores"], "jogo da eliminação":["Elimination match","Partido de eliminación"], "jogo decisivo":["Decider match","Partido decisivo"],
    "chance de vencer cada mapa:":["Chance to win each map:","Probabilidad de ganar cada mapa:"], "vitória":["Victory","Victoria"], "derrota":["Defeat","Derrota"],
    "campeão!":["Champion!","¡Campeón!"], "vice-campeão":["Runner-up","Subcampeón"], "continuar":["Continue","Continuar"], "simular série":["Simulate series","Simular serie"],
    "top 3 vão aos playoffs":["top 3 go to the playoffs","los 3 primeros van a los playoffs"], "time":["Team","Equipo"], "v-d":["W-L","V-D"],
    "venceu a chave!":["Won the bracket!","¡Ganó la llave!"], "classificação final":["Final standings","Clasificación final"], "seus jogos":["Your matches","Tus partidos"], "continuar temporada":["Continue season","Continuar temporada"],
    // fim da temporada
    "campeão do mundo!":["World champion!","¡Campeón del mundo!"], "vice-campeão do mundo":["World runner-up","Subcampeón del mundo"], "temporada histórica":["Historic season","Temporada histórica"],
    "campeão de território":["Territory champion","Campeón de territorio"], "campanha":["Campaign","Campaña"], "jogar outra temporada":["Play another season","Jugar otra temporada"], "voltar ao elenco":["Back to roster","Volver al plantel"],
    // notas de classificação
    "não passou da qualificatória":["did not pass the qualifier","no pasó la clasificatoria"], "fora do top 3 do território":["outside the territory's top 3","fuera del top 3 del territorio"],
    "eliminado na qualificatória":["eliminated in the qualifier","eliminado en la clasificatoria"], "fora da qualificatória":["not in the qualifier","fuera de la clasificatoria"], "não se classificou":["did not qualify","no se clasificó"],
    "classificado para a ewc!":["Qualified for the EWC!","¡Clasificado al EWC!"],
    // avisos
    "plano salvo recuperado.":["Saved plan restored.","Plan guardado recuperado."], "elenco original de volta.":["Original roster restored.","Plantel original restaurado."],
    "preencha as 5 funções antes de finalizar.":["Fill all 5 roles before finishing.","Completa las 5 funciones antes de finalizar."], "contrate um head coach antes de finalizar.":["Hire a Head Coach before finishing.","Contrata un Head Coach antes de finalizar."],
    "saldo negativo: venda alguém ou mude o orçamento.":["Negative balance: sell someone or change the budget.","Saldo negativo: vende a alguien o cambia el presupuesto."],
    "preencha as 5 funções antes de jogar.":["Fill all 5 roles before playing.","Completa las 5 funciones antes de jugar."], "contrate um head coach antes de jogar.":["Hire a Head Coach before playing.","Contrata un Head Coach antes de jugar."],
    "saldo negativo: ajuste o elenco antes de jogar.":["Negative balance: adjust the roster before playing.","Saldo negativo: ajusta el plantel antes de jugar."],
    "texto copiado.":["Text copied.","Texto copiado."], "não deu pra copiar neste navegador.":["Couldn't copy in this browser.","No se pudo copiar en este navegador."],
    // cartão
    "elenco ideal 2027":["Ideal roster 2027","Plantel ideal 2027"], "chegou":["Arrived","Llegó"], "química":["Chemistry","Química"], "chegaram":["Arrived","Llegaron"], "ninguém":["nobody","nadie"],
  };
  // números ordinais
  const ordEn = n => { n=+n; const s=["th","st","nd","rd"], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]); };
  // [regex, en, es] — $1.. recebem os grupos já traduzidos pelo dicionário
  const P = [
    [/^(.+) jogadores$/, "$1 players", "$1 jugadores"], [/^(.+) organizações$/, "$1 organizations", "$1 organizaciones"], [/^(.+) técnicos$/, "$1 coaches", "$1 entrenadores"],
    [/^MEUS PLANOS \((\d+)\)$/, "MY PLANS ($1)", "MIS PLANES ($1)"],
    [/^▶ Continuar a temporada da (.+)$/, "▶ Continue the $1 season", "▶ Continuar la temporada de $1"], [/^Continuar o plano da (.+) ›$/, "Continue the $1 plan ›", "Continuar el plan de $1 ›"],
    [/^Escolha uma das (\d+) orgs do VALX, de franquias a Challengers\.$/, "Pick one of the $1 VALX orgs, from franchises to Challengers.", "Elige una de las $1 orgs de VALX, de franquicias a Challengers."],
    [/^vs\. atual$/, "vs. current", "vs. actual"], [/^(.+) vs\. atual$/, "$1 vs. current", "$1 vs. actual"],
    [/^era (\d+)º$/, (n)=>"was "+ordEn(n), "era $1º"], [/^(\d+)º$/, (n)=>ordEn(n), "$1º"],
    [/^Química (.+)$/, "Chemistry $1", "Química $1"], [/^Composição (.+)$/, "Composition $1", "Composición $1"],
    [/^CHEGOU( · .+)?$/, "ARRIVED$1", "LLEGÓ$1"], [/^Previsão em (.+)$/, "Forecast in $1", "Previsión en $1"],
    [/^(\d+) times no território$/, "$1 teams in the territory", "$1 equipos en el territorio"], [/^mostrando o top 10( \+ o seu)?$/, (g)=>"showing the top 10"+(g?" + yours":""), (g)=>"mostrando el top 10"+(g?" + el tuyo":"")],
    [/^Vaga de (.+)$/, "$1 slot", "Vacante de $1"], [/^Procurar (.+) no mercado$/, "Search the market for $1", "Buscar $1 en el mercado"],
    [/^Escalar (.+) \(reserva, (\d+)\)$/, "Start $1 (bench, $2)", "Alinear a $1 (reserva, $2)"],
    [/^Jogar de (.+) \(no lugar de (.+)\)$/, "Play as $1 (replacing $2)", "Jugar de $1 (en lugar de $2)"], [/^Jogar de (.+) \(vaga aberta\)$/, "Play as $1 (open slot)", "Jugar de $1 (vacante)"],
    [/^Vender \((.+)\)$/, "Sell ($1)", "Vender ($1)"], [/^Desfazer contratação \((.+) de volta\)$/, "Undo signing ($1 back)", "Deshacer fichaje (recuperas $1)"], [/^Desfazer contratação \((.+)\)$/, "Undo signing ($1)", "Deshacer fichaje ($1)"],
    [/^Promover (.+) a Head Coach$/, "Promote $1 to Head Coach", "Ascender a $1 a Head Coach"], [/^Trocar de função com (.+)$/, "Swap roles with $1", "Intercambiar funciones con $1"],
    [/^Sem saldo: faltam (.+)\. Venda alguém primeiro\.$/, "Not enough balance: $1 short. Sell someone first.", "Sin saldo: faltan $1. Vende a alguien primero."], [/^Sem saldo: faltam (.+)\.$/, "Not enough balance: $1 short.", "Sin saldo: faltan $1."],
    [/^Contratar como (.+) \((.+) vai pro banco\)$/, "Sign as $1 ($2 goes to the bench)", "Fichar como $1 ($2 pasa al banco)"],
    [/^Contratar como (Head Coach|Assistente) \(sai (.+)\)$/, "Sign as $1 ($2 leaves)", "Fichar como $1 (sale $2)"], [/^Contratar como (.+)$/, "Sign as $1", "Fichar como $1"],
    [/^para o lugar de (.+)$/, "to replace $1", "para el lugar de $1"], [/^(\d+) (técnicos|jogadores)$/, "$1 $2", "$1 $2"], [/^mostrando (\d+)$/, "showing $1", "mostrando $1"],
    [/^Força (.+)$/, "Power $1", "Fuerza $1"], [/^saldo final (.+)$/, "final balance $1", "saldo final $1"], [/^força (.+)$/, "power $1", "fuerza $1"],
    [/^TEMPORADA 2027$/, "2027 SEASON", "TEMPORADA 2027"], [/^TEMPORADA (\d+)$/, "SEASON $1", "TEMPORADA $1"],
    [/^top 3 de cada território n[oa] (.+)$/, "top 3 from each territory in $1", "top 3 de cada territorio en $1"],
    [/^Jogar mapa (\d+)$/, "Play map $1", "Jugar mapa $1"], [/^Jogar (.+)$/, "Play $1", "Jugar $1"], [/^Mapa (\d+)$/, "Map $1", "Mapa $1"],
    [/^Grupo ([A-D])$/, "Group $1", "Grupo $1"], [/^Rodada (\d+)$/, "Round $1", "Ronda $1"], [/^Sua campanha em (.+)$/, "Your run in $1", "Tu campaña en $1"],
    [/^V$/, "W", "V"], [/^D$/, "L", "D"], [/^HC (.+)$/, "HC $1", "HC $1"],
    [/^(Campeão|Vice|\d+º) lugar$/, (g)=>(g==="Campeão"?"Champion":g==="Vice"?"Runner-up":ordEn(parseInt(g))+" place"), (g)=>(g==="Campeão"?"Campeón":g==="Vice"?"Subcampeón":g+" lugar")],
    [/^(.+) terminou em (\d+)º de (\d+)$/, (a,b,c)=>a+" finished "+ordEn(b)+" of "+c, "$1 terminó $2º de $3"],
    [/^\+(\d+) pontos$/, "+$1 points", "+$1 puntos"], [/^(\d+) pontos$/, "$1 points", "$1 puntos"], [/^(\d+)º em (.+)$/, (n,r)=>ordEn(n)+" in "+r, "$1º en $2"],
    [/^(\d+) títulos?$/, (n)=>n+(n==1?" title":" titles"), (n)=>n+(n==1?" título":" títulos")],
    [/^Próximo: (.+)$/, "Next: $1", "Próximo: $1"],
    [/^Campeão da sub-região: vaga no (.+)!$/, "Sub-region champion: spot in the $1!", "Campeón de la subregión: ¡cupo en $1!"],
    [/^Vai pra Última chance: (\d+) vagas? pra (\d+) times\.$/, (a,b)=>"Heading to Last chance: "+a+(a==1?" spot":" spots")+" for "+b+" teams.", (a,b)=>"Va a la Última oportunidad: "+a+(a==1?" cupo":" cupos")+" para "+b+" equipos."],
    [/^Classificado para o (.+)!$/, "Qualified for the $1!", "¡Clasificado para $1!"], [/^Fora do (.+)\.$/, "Out of the $1.", "Fuera de $1."],
    [/^Eliminado: só (\d+) vagas? pra EWC\.$/, (a)=>"Eliminated: only "+a+(a==1?" spot":" spots")+" for the EWC.", (a)=>"Eliminado: solo "+a+(a==1?" cupo":" cupos")+" para el EWC."],
    [/^(.+): (não passou da qualificatória|fora do top 3 do território|eliminado na qualificatória|fora da qualificatória|não se classificou)\.$/, "$1: $2.", "$1: $2."],
    [/^(.+) contratado pro banco\.$/, "$1 signed to the bench.", "$1 fichado para el banco."], [/^(.+) contratado; (.+) foi pro banco\.$/, "$1 signed; $2 went to the bench.", "$1 fichado; $2 pasó al banco."],
    [/^(.+) contratado\.$/, "$1 signed.", "$1 fichado."], [/^(.+) vendido por (.+)\.$/, "$1 sold for $2.", "$1 vendido por $2."], [/^Contratação de (.+) desfeita\.$/, "Signing of $1 undone.", "Fichaje de $1 deshecho."],
    [/^Card do elenco 2027 da (.+)$/, "$1 2027 roster card", "Tarjeta del plantel 2027 de $1"],
    [/^Buscar técnico…$/, "Search coach…", "Buscar entrenador…"], [/^Buscar jogador ou time…$/, "Search player or team…", "Buscar jugador o equipo…"],
    [/^ELENCO IDEAL 2027$/, "IDEAL ROSTER 2027", "PLANTEL IDEAL 2027"],
  ];

  function caseLike(src, out){
    if(src===src.toLowerCase() && /^[a-zà-ú]/.test(src)) return out.toLowerCase();
    if(src===src.toUpperCase() && /[A-ZÀ-Ý]/.test(src)) return out.toUpperCase();
    return out;
  }
  function dict(seg){
    const e = D[seg.trim().toLowerCase()];
    return e ? caseLike(seg.trim(), e[LANG==="en"?0:1]) : seg;
  }
  function tr1(seg){
    if(LANG==="pt") return seg;
    const d = D[seg.trim().toLowerCase()];
    if(d) return caseLike(seg.trim(), d[LANG==="en"?0:1]);
    const idx = LANG==="en"?1:2;
    for(const p of P){
      const m = p[0].exec(seg);
      if(!m) continue;
      const g = m.slice(1).map(x=>x===undefined?"":dict(x));
      const t = p[idx];
      return typeof t==="function" ? t(...g.map((x,i)=>m[i+1]===undefined?"":(/^\d+$/.test(m[i+1])?m[i+1]:x))) : t.replace(/\$(\d)/g,(_,n)=>g[n-1]===undefined?"":g[n-1]);
    }
    return seg;
  }
  function tr(text){
    if(LANG==="pt" || !text) return text;
    const lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0], core = text.trim();
    if(!core) return text;
    let out = D[core.toLowerCase()] ? tr1(core) : core;
    if(out===core && core.includes(" · ")) out = core.split(" · ").map(tr1).join(" · ");
    if(out===core) out = tr1(core);
    return out===core ? text : lead+out+trail;
  }
  window.vxTr = tr;

  // ---- DOM ----
  const store = new WeakMap(); // nó -> texto original em PT
  function doNode(n){
    if(n.nodeType===3){
      const orig = store.has(n) && store.get(n).out===n.nodeValue ? store.get(n).src : n.nodeValue;
      const out = LANG==="pt" ? orig : tr(orig);
      if(out!==n.nodeValue){ store.set(n,{src:orig,out}); n.nodeValue = out; }
      else if(!store.has(n)) store.set(n,{src:orig,out});
    } else if(n.nodeType===1){
      if(n.tagName==="SCRIPT"||n.tagName==="STYLE") return;
      ["placeholder","alt","aria-label","title"].forEach(a=>{
        if(!n.hasAttribute(a)) return;
        const key="data-pt-"+a; if(!n.hasAttribute(key)) n.setAttribute(key, n.getAttribute(a));
        const o = n.getAttribute(key); const out = LANG==="pt"?o:tr(o); if(n.getAttribute(a)!==out) n.setAttribute(a,out);
      });
      n.childNodes.forEach(doNode);
    }
  }
  let busy=false;
  const mo = new MutationObserver(muts=>{
    if(busy) return; busy=true;
    try{ muts.forEach(m=>{ m.addedNodes.forEach(doNode); if(m.type==="characterData") doNode(m.target); }); }finally{ busy=false; }
  });
  function start(){ mo.observe(document.body,{childList:true,subtree:true}); doNode(document.body); document.documentElement.lang = LANG==="en"?"en":LANG==="es"?"es":"pt-BR"; }

  // ---- canvas (cartão em imagem) ----
  const cf = CanvasRenderingContext2D.prototype.fillText, cm = CanvasRenderingContext2D.prototype.measureText;
  CanvasRenderingContext2D.prototype.fillText = function(t,...r){ return cf.call(this, tr(String(t)), ...r); };
  CanvasRenderingContext2D.prototype.measureText = function(t){ return cm.call(this, tr(String(t))); };

  // ---- textos de compartilhar ----
  const _shareText = window.shareText, _seasonShare = window.seasonShareText;
  window.shareText = function(plan){
    if(LANG==="pt") return _shareText(plan);
    const L = planLedger(plan), pw = planPower(plan), pos = territoryTable(plan).findIndex(r=>r.me)+1;
    const lines = SLOT_ORDER.map((r,i)=>`${tr(ROLE_PT[r])}: ${plan.slots[i]||"—"}`);
    const en = LANG==="en";
    return (en?`I rebuilt ${plan.org} for 2027 on VALX 🔧`:`Reconstruí a ${plan.org} para 2027 en VALX 🔧`)+`\n\n${lines.join("\n")}\nHC: ${plan.coach||"—"}\n\n`+
      (L.signed.length?`${en?"Arrived":"Llegaron"}: ${L.signed.join(", ")}\n`:"")+
      (L.sold.length?`${en?"Left":"Salieron"}: ${L.sold.join(", ")}\n`:"")+
      (en?`Power ${pw.power.toFixed(1)} · forecast ${ordEn(pos)} in ${tr(REGION_PT[plan.region])}`:`Fuerza ${pw.power.toFixed(1)} · previsión ${pos}º en ${tr(REGION_PT[plan.region])}`);
  };
  window.seasonShareText = function(se){
    if(LANG==="pt") return _seasonShare(se);
    const t = seasonTitles(se), en = LANG==="en";
    const lines = STAGES.map(k=>{ const st=se.stages[k]; return `${STAGE_PT[k]}: ${st.status==="done"?tr(placeLabel(st.pos)):(en?"not qualified":"no clasificado")}`; });
    const nt = t.terr.length+t.intl.length;
    return (en?`I played the 2027 season with the rebuilt ${se.org} on VALX 🏆`:`Jugué la temporada 2027 con ${se.org} reconstruido en VALX 🏆`)+`\n\n${lines.join("\n")}\n\n${se.points[se.me]||0} ${en?"points":"puntos"} · ${nt} ${en?"title(s)":"título(s)"}\n${en?"Roster":"Plantel"}: ${se.myTeam.slots.join(", ")} · HC ${se.myTeam.coach}`;
  };

  // ---- troca de idioma em tempo real ----
  window.setLang = function(l){
    LANG = l; window.VALX_LANG = l;
    mo.disconnect();
    doNode(document.body);
    mo.observe(document.body,{childList:true,subtree:true});
    document.documentElement.lang = l==="en"?"en":l==="es"?"es":"pt-BR";
    try{ render(); }catch(e){}
  };
  start();
})();
