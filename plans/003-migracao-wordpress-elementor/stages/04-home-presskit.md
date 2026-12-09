# Etapa 4 — Home e press kit no Elementor

**Status:** Não iniciada  
**Dependência:** etapa 3  
**Critérios:** AC-06, AC-07, AC-09

## Entregável

Home e press kit completos no Elementor, com widgets nativos, recriados
automaticamente a partir de JSON versionado.

## Tarefas

- [ ] Navegação: já está no widget do hero (etapa 3); configurar os links
  (âncoras, press kit, loja) e desligar o cabeçalho do Hello Elementor.
- [ ] Seções música, about, vídeo, galeria, booking e rodapé conforme o
  mapeamento de ARCHITECTURE.md, mantendo a paleta clara, verde e roxa.
- [ ] Página press kit com biografias, fatos e downloads.
- [ ] `seed/content.json` a partir dos textos de `cms/src/seed.ts`; importar
  imagens para a biblioteca de mídia.
- [ ] Exportar `_elementor_data` para `seed/pages/*.json` e implementar a
  importação idempotente com troca de IDs de mídia; comando `export:pages`.
- [ ] Playwright de AC-06, AC-07 e AC-09.

## Critério de conclusão

Ciclo `down -v` + `up` recria as duas páginas; âncoras, links e downloads
funcionam; sem overflow nas 4 larguras.

## Evidências

Preencher ao executar.
