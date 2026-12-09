# Etapa 3 — Widget do hero — obrigatório

**Status:** Não iniciada  
**Dependência:** etapa 2  
**Critérios:** AC-02, AC-03, AC-04, AC-05

## Entregável

Widget **Scorpion Cosmic Hero** fiel ao hero do Next, editável no Elementor.
Primeiro marco revisável: apresentar ao usuário antes da etapa 4.

## Fontes do porte

`app/components/hero/CosmicHero.tsx`, `Wordmark.tsx`,
`app/components/brand/ScorpionIcon.tsx`, `app/components/cosmic/CosmicEffects.tsx`,
`StarField.tsx`, `shaders.ts` e as regras `.cosmic*` de `app/globals.css`.

## Tarefas

- [ ] Controles de conteúdo e estilo conforme ARCHITECTURE.md.
- [ ] `render()` em PHP com o mesmo HTML do `CosmicHero.tsx`, texto no HTML
  inicial, escape de todos os campos, um h1, decoração com `aria-hidden`.
- [ ] Wordmark: SVG do escorpião quando o nome for "Scorpion"; texto caso contrário.
- [ ] Porte de nebulosa (Three.js + shader) e estrelas (canvas 2D) para JS puro,
  mantendo DPR, 30 fps, pausa, perda de contexto e reduced motion.
- [ ] Handler `frontend/element_ready` com destruição completa da instância
  anterior ao re-renderizar no editor.
- [ ] CSS portado com prefixo do widget; fallback de nebulosa em gradiente.
- [ ] Scripts e estilos só via `get_script_depends()`/`get_style_depends()`.
- [ ] Playwright de AC-02 a AC-05 e capturas lado a lado com as do Next.

## Critério de conclusão

Hero reconhecível como o do Next nas duas resoluções; editar campos no
Elementor atualiza preview e página; fallbacks legíveis; sem acúmulo de
contextos WebGL no editor; usuário revisou o resultado.

## Evidências

Preencher ao executar.
