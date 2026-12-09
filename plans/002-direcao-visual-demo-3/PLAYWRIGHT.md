# Verificações Playwright — plano 002

Executar contra conteúdo de teste controlado e também verificar o HTML inicial.
Registrar capturas comparáveis em 1440×900 e 390×844 e verificar 768 e 1920 px.

| Critério | Comportamento a verificar |
|---|---|
| Hero e conteúdo editorial | Título acessível único, nome real, kicker, tagline, introdução e CTAs presentes; wordmark Scorpion somente com nome correspondente. |
| Navegação e links | #music, #about, #gallery e #contact existem; /presskit abre; menu móvel abre, fecha e funciona por teclado. |
| Ordem e destinos | Seções aparecem na ordem do plano; áudio, vídeo, mailto, redes e downloads conservam URLs do conteúdo. |
| Fallback | Com JavaScript desabilitado, reduced motion ou WebGL indisponível, título e navegação permanecem legíveis e funcionais. |
| Responsividade | Sem overflow horizontal nem corte do wordmark nas quatro larguras; foco visível e touch utilizável. |
| Acessibilidade e estabilidade | Um h1 por rota, decoração escondida, sem erros de hidratação; captura e console registrados. |
| Desempenho | Chunk Three.js separado; trace móvel sem tarefas longas recorrentes acima de 50 ms ou ajuste documentado e repetido. |
