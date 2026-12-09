# Verificações Playwright — plano 003

Rodar pelo serviço `node` do compose (profile `tools`) contra
`http://wordpress:80`, ou do host contra `http://localhost:8889`. Base:
`tests/cosmic-ui.spec.mjs` do Next, adaptado às URLs e seletores do widget.

Larguras: 1440×900 e 390×844 com captura; 768 e 1920 px sem overflow.
Referência visual do hero: `plans/002-direcao-visual-demo-3/evidence/hero-desktop.png`
e `hero-mobile.png`.

| Critério | Comportamento a verificar |
|---|---|
| AC-02 | Página publicada exibe kicker, h1, tagline, texto, CTA e ticker do conteúdo seedado; após alterar um campo via WP-CLI ou editor, o novo texto aparece. |
| AC-03 | Capturas do hero após a entrada (≈1,5 s) nas duas resoluções, salvas ao lado das do Next; wordmark não corta; canvas WebGL e canvas de estrelas presentes. |
| AC-04 | `reducedMotion: 'reduce'`: sem canvas WebGL, texto visível. `javaScriptEnabled: false`: texto, CTA e âncoras funcionam. WebGL bloqueado (`getContext` retornando null): fallback CSS visível, sem erro no console. Aba oculta: RAF deixa de ser agendado. Editor: após 10 alterações de controle no preview, só um contexto WebGL ativo. |
| AC-05 | Página sem o widget (ex.: loja) não carrega os scripts do hero nem Three.js. Nenhuma requisição a `fonts.googleapis.com`/`fonts.gstatic.com`. Trace móvel com CPU 4x registrado. |
| AC-06 | Seções na ordem; `#music`, `#about`, `#gallery`, `#contact` existem e a navegação rola até elas; vídeo é iframe do YouTube; booking é `mailto:`; `scrollWidth <= innerWidth` nas 4 larguras; um único h1. |
| AC-07 | Press kit abre; cada link de download responde 200 com o tipo de arquivo esperado. |
| AC-08 | Escolher tamanho, adicionar ao carrinho, finalizar com pagamento offline; tela de pedido recebido; pedido listado no admin (via WP-CLI `wc shop_order list`). |
| AC-09 | Após `down -v` e `up`, home e press kit passam nas verificações de AC-02 e AC-06 sem intervenção manual. |

Console: falhar o teste em qualquer `pageerror` ou `console.error` nas páginas
públicas. Registrar capturas e traces em `plans/003-migracao-wordpress-elementor/evidence/`.
