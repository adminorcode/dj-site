# Status consolidado

Última atualização: 2026-12-14.

| ID | Plano | Status | Próximo marco | Tracker externo |
|---|---|---|---|---|
| 001 | [Portar conteúdo para Strapi](./001-strapi-cms/README.md) | Concluído | Ambiente local integrado validado | N/A |
| 002 | [Incorporar direção visual do demo 3](./002-direcao-visual-demo-3/README.md) | Cancelado — substituído pelo 003 | Hero implementado no Next vira referência visual do 003 | N/A |
| 003 | [Migração para WordPress com Elementor](./003-migracao-wordpress-elementor/README.md) | Em andamento | Aprovação da etapa 4 e dos idiomas pt-BR/EN; depois etapa 6: validação final | N/A |
| 004 | [Parallax e movimento nas seções D2](./004-movimento-parallax/README.md) | Concluído | Etapas 1 a 6 concluídas e no `master` | N/A |
| 005 | [Área do cliente: acompanhar pedidos](./005-area-do-cliente/README.md) | Implementado | Etapas 1 a 5 concluídas e validadas (61 testes verdes), sem commit. D-05 (prazo de produção) pendente | N/A |

## Etapas do plano 003

| Etapa | Entrega | Estado |
|---|---|---|
| 003.1 | [Checkpoint e ambiente Docker](./003-migracao-wordpress-elementor/stages/01-ambiente-docker.md) | Concluída |
| 003.2 | [Plugin e fundação visual](./003-migracao-wordpress-elementor/stages/02-fundacao.md) | Concluída |
| 003.3 | [Widget do hero — obrigatório](./003-migracao-wordpress-elementor/stages/03-hero.md) | Concluída |
| 003.4 | [Home e press kit no Elementor](./003-migracao-wordpress-elementor/stages/04-home-presskit.md) | Concluída, aguardando aprovação |
| 003.5 | [Loja de camisetas](./003-migracao-wordpress-elementor/stages/05-loja.md) | Concluída (peças sob encomenda; prazo a definir) |
| 003.6 | [Validação final e handoff](./003-migracao-wordpress-elementor/stages/06-validacao.md) | Não iniciada |

Sequência: 003.1 → 003.2 → **003.3 (hero obrigatório)** → 003.4 → 003.6.
003.5 pode correr em paralelo depois de 003.1.

## Histórico do plano 002

Cancelado em 2026-12-09 pela decisão de migrar o site para WordPress com
Elementor. O hero cósmico, a navegação e a restauração da paleta clara foram
implementados e validados no Next (ver [execução](./002-direcao-visual-demo-3/EXECUTION.md));
as etapas restantes não serão feitas no Next. O código do hero em
`app/components/` e as capturas em `002-direcao-visual-demo-3/evidence/` são a
fonte e a referência visual do widget do 003.

## Ordem de execução

1. `001-strapi-cms`: concluído.
2. `002-direcao-visual-demo-3`: cancelado; hero serve de referência.
3. `003-migracao-wordpress-elementor`: ambiente Docker, hero como widget
   Elementor, home e press kit, loja de camisetas.
4. `004-movimento-parallax`: depende das etapas 1–4 do 003; entra antes da
   validação final do 003 (003.6), se aprovado.
