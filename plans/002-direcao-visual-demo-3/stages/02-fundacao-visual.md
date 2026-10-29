# Etapa 2 — Fundação visual

**Status:** Não iniciada  
**Dependência:** 01 — Baseline concluída.  
**Plano:** [002 — Direção visual do demo 3](../README.md)

## Entregável

Sistema visual compartilhado pronto para receber o hero e as seções.

## Tarefas

- [ ] Extrair ScorpionIcon e wordmark para app/components/brand/, separando SVG estático de animação.
- [ ] Definir paleta, escala tipográfica e fontes do demo em tokens compartilhados.
- [ ] Separar estilos de home e press kit; resolver colisões entre CSS legado e utilities Tailwind.
- [ ] Preparar superfícies e decoração de seções sem alterar ordem ou conteúdo.
- [ ] Adicionar somente dependências necessárias, com versões fixadas e lockfile atualizado.
- [ ] Preparar fronteiras servidor/cliente; manter consultas CMS e metadata no servidor.

## Áreas envolvidas

app/globals.css, app/layout.tsx, app/styles/, app/components/brand/, package.json e lockfile.

## Critério de conclusão

Home e press kit renderizam conteúdo real, sem erros de hidratação; tokens e marca reutilizáveis; nenhum segredo em props ou bundle.

## Evidências

Preencher ao executar: arquivos alterados, capturas, comandos/resultados e limitações.

