# VALX — Simulador de VALORANT

Jogo de fantasy esports de VALORANT: monte seu Super Time, jogue o Mundial, o Regional, a Copa do Mundo ou a carreira **Rumo à Ascensão** (VCT 2027). Em português, inglês e espanhol.

## Estrutura

```
index.html            página (HTML semântico: <main>, <footer>) que carrega tudo
css/style.css         estilos, divididos em seções numeradas
img/favicon.png       ícone
js/
  data/               dados: jogadores, organizações, elencos, técnicos, países
  game/               regras: química, composição, formatos, motor de partidas, chaves
  ascensao/           carreira: montagem de times, Open Qualifiers, temporada, Masters, Champions
  i18n/               textos em PT / EN / ES
  ui/                 telas (HTML gerado), bandeiras e eventos de clique
  main.js             inicialização
tools/build.py        gera o jogo em um arquivo só (dist/index.html)
dist/index.html       jogo completo em UM arquivo (para publicar de forma simples)
```

A ordem dos `<script>` no `index.html` importa: dados → regras → Ascensão → textos → telas → início.

## Como rodar

Abra `index.html` no navegador (as fontes do Google precisam de internet).

## Como publicar

- **Pasta completa:** suba `index.html`, `css/`, `js/` e `img/` para a raiz do repositório (GitHub Pages).
- **Um arquivo só:** rode `python3 tools/build.py` e suba apenas `dist/index.html` como `index.html`.

## Convenções

- Uma responsabilidade por arquivo; nomes sem espaço nem acento.
- Mudou algo? Gere o `dist/index.html` de novo antes de publicar.
- A versão exibida está em `index.html` (selo `v 1.4`) e as novidades em `js/i18n/translations.js`.
