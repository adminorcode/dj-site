# Execução — plano 002

## 2026-10-29 — baseline parcial e bloqueio

- Checkpoint inicial: `8a9151f`, enviado para `origin/master`.
- Branch de trabalho: `codex/002-direcao-visual-demo-3`, criada a partir de
  `master` após fetch e pull fast-forward. Nenhuma alteração visual realizada.
- `npm run test:unit`: passou, 9 testes.
- `npm run build`: passou; artefato Sites validado. `dist/client` contém
  499.313 bytes em 26 arquivos; maiores scripts: 189.752 e 80.933 bytes.
- `npm run test:rendered`: passou, 4 testes, incluindo webhook e preview.
- `npm run lint`: falhou no baseline, antes da implementação, com 6 erros e
  4 avisos em arquivos de `references/`. Os erros incluem `Date.now()` durante
  renderização nos demos 1, 2 e 3 e erros JSX no demo original.

O usuário autorizou excluir `references/` do lint; a repetição de `npm run lint`
passou. Os demos continuam preservados. Capturas em `evidence/baseline/` cobrem
home e press kit, além de entrada, menu e página do demo em 1440×900 e 390×844.
As páginas atuais usaram o fallback de desenvolvimento: uma imagem externa não
carregou; os arquivos são comparação de layout, não evidência de mídia do CMS.
Os servidores temporários foram encerrados após a captura.

Inventário: `src/sections/Hero.tsx`, `src/components/brand.tsx`,
`NebulaBackground.tsx` (shader Three.js), `StarField.tsx`, `SectionBlock.tsx`,
`Nav.tsx` e `index.css` são as principais fontes visuais do demo 3. O HTML do
demo carrega Orbitron, Space Grotesk e Share Tech Mono do Google Fonts. Versões
instaladas no demo: Three.js 0.185.1, Framer Motion 13.1.0 e @types/three 0.185.4.
Home preserva #music, #about, #gallery, /presskit, URLs de áudio/vídeo e redes;
booking usa mailto editorial. Press kit preserva a volta à home, biografias,
fatos, imagens e downloads editoriais. O novo #contact será adicionado no booking.

## Correção de direção visual

Após a primeira versão, o usuário esclareceu que o hero era obrigatório, mas
não desejava o restante do site preto. Removidas as alterações globais de cor e
as decorações escuras das seções; preservado o hero cósmico. A home volta a usar
fundo claro, about verde e booking roxo, e o press kit volta à paleta anterior.
As etapas posteriores permanecem em andamento até reavaliar seus critérios sob
essa direção e concluir revisão e validação.

## Implementação e validação parcial

- Hero e navegação implementados em `app/components/`; SVG, shader e estrelas
  adaptados do demo 3, com conteúdo server-side e chunks cliente separados.
- Paleta clara, verde e roxa restaurada nas seções após a correção do usuário;
  detalhes técnicos discretos mantêm essas superfícies claras.
- Revisão independente identificou e motivou correções para contraste do CMS
  indisponível, nome editorial longo, ticker, foco de teclado e DPR. Nova revisão
  confirmou a correção pontual de foco. Nem todas as lacunas de evidência foram
  fechadas: a troca de nome no CMS editorial real ainda carece de validação.
- Validação após as correções: `npm run test:unit` 9/9; `npm run build` passou
  e validou o artefato Sites; `npm run test:rendered` 4/4; `npm run lint`
  passou com a exclusão de `references/` autorizada; `npm run test:ui` 12/12.
  Teste adicional de estilos do estado indisponível passou em ambas as rotas,
  usando markup simulado, não uma falha real do CMS.
- Perfis locais em `evidence/performance-production.json` e traces associados:
  artefato de produção, CMS HTTP simulado, Chrome headless, móvel com CPU 4x.
  Quatro tarefas longas ocorreram na inicialização móvel (141–332 ms); nenhuma
  posterior ao intervalo inicial em 20 s. A medição não substitui dispositivo real.
  O Three.js está em chunk próprio, de aproximadamente 724 KB sem compressão.
- Verificações adicionais em artefato de produção com CMS HTTP simulado: nome
  longo retornado por `/api/site-setting` renderizou integralmente no hero e
  manteve o botão do menu dentro de 390 px; toque abriu o menu e navegou para
  `#gallery`. Visibilidade simulada pausou os callbacks de animação e a retomada
  voltou a agendá-los. Isso não equivale a alterar conteúdo no CMS editorial real.
- `npx tsc --noEmit`, comando extra não configurado no projeto, falhou em
  arquivos não alterados (tipos Cloudflare, imports `.ts` e aliases dos demos).
  O build exigido passou; não se afirma que este comando extra passou.
- Revisão estruturada em `review.json`, validada com `--require-evidence`,
  identifica a revisão e o hash do conjunto local de código revisado.
- Próxima ação: completar a auditoria dos critérios com a direção clara e validar
  edição no CMS editorial real antes de declarar o plano concluído.
