# Etapa 4 — Home e press kit no Elementor

**Status:** Concluída, aguardando aprovação do usuário  
**Dependência:** etapa 3  
**Critérios:** AC-06, AC-07, AC-11, AC-12 (AC-09 na validação final)

## Entregável

Home e press kit na direção D2, editáveis no Elementor com widgets próprios do
`scorpion-core`, recriados a partir de JSON versionado.

## Decisão: widgets próprios em vez de widgets nativos

O plano previa widgets nativos com fidelidade aproximada. A D2 depende de
tabelas (faixas, agenda, contatos), da linha lateral, de títulos em três
tamanhos e de degradês entre seções, que os widgets nativos não montam sem
CSS solto por página. Cada seção virou um widget com controles em português,
estilos em `assets/css/site.css` e classes de contêiner (`sc-sec`, `sc-black`,
`sc-paper`, `sc-fade-to-paper`, `sc-fade-to-black`, `sc-flush`). O artista
edita textos, links, fotos, faixas, datas e vídeos no painel; o layout fica
protegido.

| Widget | Seção |
|---|---|
| Scorpion Título de seção | § e número, título (3 tamanhos), informação à direita, marcador na linha |
| Scorpion Música | Último lançamento e tabela de faixas (colunas BPM, tom e plays só aparecem se preenchidas) |
| Scorpion Live sets | Vídeo em destaque sobre foto e lista dos sets; player sob demanda |
| Scorpion Sobre | Foto, frase, biografia e ficha; também no press kit |
| Scorpion Agenda | Próxima data em cartão limão, tabela das demais; datas passadas somem |
| Scorpion Galeria | 3 fotos em destaque, restante no lightbox do Elementor |
| Scorpion Merch | Produtos publicados no WooCommerce, ou aviso enquanto a loja não abre |
| Scorpion Lista de inscrição | Formulário da lista de sinal |
| Scorpion Booking | Foto com "Book Scorpion", contatos e caixa do press kit |
| Scorpion Downloads, Rodapé, Barra superior, Barra rápida (celular) | Press kit e navegação |

## Tarefas

- [x] Fontes Archivo (eixos de peso e largura) e JetBrains Mono servidas pelo
  plugin; kit do Elementor v2 com a paleta e a tipografia da D2.
- [x] Widgets e estilos da D2, desktop e celular (barra rápida Listen ·
  Dates · Booking, faixas com botão de 48 px, loja em rolagem lateral).
- [x] Live sets com os sets públicos do canal `@scorpion_live`, em destaque o
  de maior audiência (Secret Festival, 33 mil views).
- [x] Faixas reais do canal (remixes e originais, com plays do YouTube).
- [x] Lista de sinal no WordPress: tipo de post privado, CSV, exportador e
  apagador de dados pessoais.
- [x] Press kit: barra superior, biografia, ficha e três downloads (foto, bio,
  ZIP).
- [x] `npm run pages:build` (`scripts/build-pages.mjs`) gera
  `seed/pages/*.json`; seed `pages` v2 grava as páginas se não foram editadas
  no Elementor; seed `media-alts` corrige os textos alternativos.
- [x] Playwright: `home.spec.mjs` e teste da home no editor.
- [ ] Ciclo `down -v` + `up` (AC-09): fica para a validação final, junto com
  a loja, porque apaga o banco local.

## Conteúdo do artista

Mídia real do press kit do artista (pasta "Scorpion Presskit" no Google Drive,
2026-12-09), no lugar do conteúdo provisório (fotos do Unsplash, biografia de
exemplo, `booking@example.com`):

- **Fotos:** 3 das 10 fotos de divulgação (PNG sem fundo) aplicadas sobre fundo
  escuro em `seed/media/` (sobre, press kit, booking e foto de divulgação). As
  10 em alta ficam no Drive, linkadas nos downloads do press kit.
- **Quadros de vídeo:** hero, capa do lançamento, fundo dos live sets e galeria
  (5 fotos) saem dos vídeos profissionais do Garden Music Festival (4K) e do
  Atmosphere, escolhidos por nitidez medida quadro a quadro. Os vídeos de
  câmera de ação (Secret) e os com marca d'água (Agrabah) ficaram de fora: os
  quadros saíam borrados. As fotos da galeria já saem no formato da grade
  (3:2 e 3:4) e o widget entrega o tamanho cheio com `srcset`/`sizes`, sem
  ampliar versões de 768 px.
- **Biografia oficial** (documento "Bio Apresentação") na home, no press kit e
  em `biography.txt` (português e inglês), sem a idade, que envelhece.
- **Booking:** agência Sgt Bookings (WhatsApp público do perfil @sgtbookings,
  indicado no Instagram do artista), no lugar do e-mail de exemplo.
- **Logos** (SVG branco, preto e ciano) no ZIP do press kit.
- Não importados: vídeos brutos (40–690 MB por arquivo) e masters WAV de
  "Músicas para Flyers"; os sets continuam no YouTube.

O seed (`media` v2) troca a mídia cujo arquivo mudou e apaga a que saiu da lista.
Agenda e merch seguem com estado vazio até o artista cadastrar datas e camisetas.

## Evidências

Revisão: `34e1cf9` + alterações locais da etapa 4.

- `npm run test:ui` → 26 passaram, 6 pulados (testes só de desktop ou só de
  mobile), em 1440×900 e 390×844:
  - `home.spec.mjs`: ordem das seções, âncoras do menu do hero, um h1, sem
    overflow, sem Google Fonts nem embed do YouTube antes do clique, fontes
    Archivo e JetBrains Mono carregadas, estados vazios; player no clique e
    troca de set pela lista (rede do YouTube bloqueada no teste); barra rápida
    escondida no hero e no booking (celular); inscrição sem consentimento
    bloqueada, inscrição no painel e no CSV; reenvio de e-mail já inscrito não
    altera dados, texto de consentimento forjado recusado, campos em lista
    respondem 303; press kit com um h1 e
    downloads com status 200.
  - `editor.spec.mjs`: home abre no editor com os widgets no painel e as
    seções no preview.
- Varredura no navegador em 360, 375, 390, 768, 1024, 1440 e 1920 px (home e
  press kit): sem overflow horizontal e sem palavra quebrada ao meio nos
  títulos, faixas, sets e contatos.
- Capturas: [home desktop](../evidence/etapa4-home-desktop.png),
  [home celular](../evidence/etapa4-home-mobile.png),
  [editor](../evidence/etapa4-editor-home.png).
- Revisão independente: [etapa4-review.json](../evidence/etapa4-review.json)
  (válida com `validate_review.py --require-evidence`), aprovada depois das
  correções; restam duas observações de implantação (cache de página e IP real
  atrás de proxy) para D-03.

## Idiomas

Pedido do usuário depois da etapa 4: português do Brasil como padrão e inglês,
com plugin consolidado (AC-13).

- **TranslatePress 3.4.2** (gratuito) fixado no Dockerfile e ativado pelo init.
  Português sem prefixo, inglês em `/en/`, seletor flutuante do plugin
  desligado. Polylang foi descartado: compatibilidade com WooCommerce só no
  add-on pago.
- **Conteúdo** (Elementor) escrito em português. `npm run pages:build` gera,
  junto com as páginas, `seed/i18n/en_US.json` (pares pt → en, 97 textos); o
  bloco `translations` do seed grava esses pares no dicionário do
  TranslatePress como tradução revisada, sem sobrescrever o que já tiver sido
  editado no painel. Daqui em diante, texto novo é traduzido pelo editor visual
  do TranslatePress (barra do admin → Traduzir página).
- **Textos fixos dos widgets** (cabeçalhos de tabela, mensagens do formulário,
  rótulos de acessibilidade) usam gettext, fonte em inglês e tradução em
  `languages/scorpion-core-pt_BR.l10n.php`.
- **Complementos ao plano gratuito**, em `includes/class-i18n.php`: tradução do
  `alt` das imagens (acessor `img[alt]`) e da meta description pelo mesmo
  dicionário; seletor PT · EN próprio no menu do hero, na barra do press kit e
  no rodapé.
- **Ajustes para a tradução casar:** descrição dos sets num elemento oculto em
  vez de `data-meta`; título do set no botão de play como texto para leitor de
  tela em vez de `aria-label`; número de fotos da galeria fora do texto
  traduzível; legenda das fotos separada do número.
- **Lista de sinal:** volta para a página no idioma do envio e guarda o idioma
  (`_sc_lang`, coluna `language` no CSV). O texto de consentimento guardado é o
  original em português, com o idioma em que foi mostrado.
- **Textos em português mais longos** pediram títulos mais curtos ("Na
  íntegra.", "Leve o Scorpion", "Saiba antes.") e, no tablet, título grande
  proporcional à largura e cabeçalho que desce a informação lateral em vez de
  partir palavra (o "Scorpion" já quebrava em 768 px no inglês).

Evidências (`34e1cf9` + alterações locais):

- `npm run test:ui` → 37 passaram, 7 pulados (só desktop ou só celular).
  `i18n.spec.mjs`: em `/en/` e `/en/press-kit/` nenhum texto do dicionário
  presente na versão em português fica sem tradução; `lang` e `hreflang`;
  cabeçalhos dos widgets e meta description em cada idioma; seletor troca o
  idioma mantendo a página; menu do hero no celular com "Menu"/"Close" e o
  seletor; inscrição em `/en/` volta para `/en/?signal=ok` e o CSV registra
  `en_US`.
- Varredura de 360 a 1920 px (7 larguras) em `/`, `/en/`, `/press-kit/` e
  `/en/press-kit/`: sem rolagem lateral e sem palavra partida (quebra em hífen
  de "e-mail" é aceita).
- Capturas: [home em inglês, desktop](../evidence/etapa4-i18n-en-desktop.png),
  [home em inglês, celular](../evidence/etapa4-i18n-en-mobile.png); as capturas
  da home acima já mostram a versão em português.
- Revisão independente: [etapa4-i18n-review.json](../evidence/etapa4-i18n-review.json)
  (válida com `validate_review.py --require-evidence`), aprovada depois das
  correções (nome acessível do merch e da agenda, consentimento padrão em
  português, idioma da inscrição restrito a pt_BR/en_US, aviso de editor fora da
  página pública); 3 observações P3 abertas no JSON.

## Mídia do artista — evidências

- `npm run test:ui -- tests/home.spec.mjs tests/i18n.spec.mjs` → 21 passaram,
  3 pulados. Novo teste: home e press kit sem `example.com`, Unsplash ou texto
  provisório; booking aponta para o WhatsApp da agência; ZIP com foto,
  biografia e logos.
- Varredura de quebras ampliada para 17 larguras (360 a 1920 px): limpa. Ela
  achou palavras partidas em 1180 e 1280 px, anteriores a esta mudança; os
  títulos grandes passaram a escalar com a largura (`min(176px, 10.4vw)`,
  `min(112px, 8vw)`, `min(48px, 3.6vw)`).
