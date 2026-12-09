# Etapa 2 — Plugin e fundação visual

**Status:** Não iniciada  
**Dependência:** etapa 1  
**Critérios:** AC-05 (fontes), base para AC-02 a AC-07

## Entregável

`scorpion-core` registra um widget vazio no Elementor, serve as fontes do site
e o kit global do Elementor tem a paleta e a tipografia do projeto.

## Tarefas

- [ ] Estrutura do plugin: bootstrap, registro de widgets em
  `elementor/widgets/register`, categoria "Scorpion" no painel.
- [ ] Serviço `node` no compose (profile `tools`) com esbuild e Playwright
  (adiado da etapa 1).
- [ ] Build com esbuild (estágio node do Dockerfile e watch no serviço `node`),
  saída em `assets/build/` com split do Three.js.
- [ ] Fontes woff2 locais (Orbitron, Space Grotesk, Share Tech Mono) com licença OFL.
- [ ] Seed: desativar Google Fonts do Elementor; cores e fontes globais do kit.
- [ ] Esqueleto de `seed-content` idempotente chamado pelo init.

## Critério de conclusão

Widget de teste aparece no painel; nenhuma requisição a Google Fonts em página
com Elementor; reiniciar o container não duplica nem sobrescreve configuração.

## Evidências

Preencher ao executar.
