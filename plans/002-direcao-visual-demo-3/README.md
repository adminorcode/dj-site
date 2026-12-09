# 002 — Incorporar a direção visual do demo 3

**Status:** Cancelado em 2026-12-09 — substituído pelo
[plano 003](../003-migracao-wordpress-elementor/README.md); o hero implementado
é a referência visual da migração. Ver [execução](./EXECUTION.md)  
**Data:** 2026-10-29  
**Referência visual oficial:** `references/scorpion-cosmic-dj-website (3)`  
**Base funcional:** site atual em `app/` e integração em `lib/strapi/`  
**Tracker externo:** N/A

**Correção de direção em 2026-10-29:** o usuário esclareceu que não queria o
site inteiro preto. Manter o hero cósmico e restaurar a aparência clara e
colorida anterior das demais seções e do press kit. A nova orientação prevalece
sobre as instruções abaixo que exigem superfícies escuras globalmente; a
harmonização dessas áreas precisa respeitar as cores existentes.

## Objetivo e decisão do usuário

O site atual tem a estrutura desejada, mas precisa da criatividade do demo 3.
Incorporar sua linguagem visual à home e ao press kit, preservando o conteúdo
editorial, as rotas e as integrações existentes. O hero inicial do demo é
obrigatório e constitui o primeiro marco da implementação.

Este plano autoriza planejamento; nenhuma incorporação visual foi executada.
As referências permanecem preservadas. Os quatro demos e o ambiente integrado
foram desligados a pedido do usuário.

## Diagnóstico do código

- A home atual é um Server Component: carrega conteúdo, metadata e draft mode
  no servidor. Tem hero, música, biografia, vídeo, galeria, booking e rodapé.
- O press kit já possui biografias, fatos e downloads reais geridos no CMS.
- O demo é uma SPA React. Seu `App.tsx` reúne fundo cósmico, intro de 2,2 s,
  cursor, progresso, navegação e seções com dados próprios.
- `Hero.tsx` depende de `brand.tsx`, Framer Motion e dos estilos do demo.
  A nebulosa e as estrelas ficam fora do Hero, no `App.tsx`: importar apenas
  o componente não reproduz a experiência aprovada.
- `NebulaBackground.tsx` usa Three.js e um shader procedural;
  `StarField.tsx` usa canvas 2D. Ambos têm loops de animação.
- `SectionBlock.tsx` oferece superfícies escuras alternadas, constelações,
  marcas d'água, numeração, linhas neon e parallax.
- O formulário do demo apenas muda estado local; não envia mensagens.
  Links sociais e agenda do demo não constituem dados editoriais válidos.

## Direção visual e mapa de incorporação

| Área | Incorporar do demo 3 | Preservar do site atual |
|---|---|---|
| Hero — obrigatório | Composição central em tela cheia, wordmark com escorpião no primeiro O, entrada escalonada, shockwave, brilho cyan, tagline acid, CTA com ripple, indicação de scroll | Textos editáveis, identidade do artista, contato e acesso à música/press kit |
| Ambiente do hero | Shader de nebulosa, estrelas em camadas, vinheta e parallax suave | Renderização inicial útil e conteúdo legível antes de carregar os efeitos |
| Navegação | Linguagem tecnológica, marca, transparência e menu móvel do demo | Rotas e âncoras reais; press kit sempre acessível |
| Música | Tratamento de Mixes: linhas técnicas, detalhes neon e waveform decorativa | Faixas, duração e destinos de áudio/links do Strapi; sem player fictício |
| Biografia | Tipografia, constelações, órbitas e composição visual de About | Retrato, biografia e estatísticas editoriais |
| Vídeo | Moldura cósmica, contraste e interação coerentes com o demo | Vídeo destacado, imagem e URL atuais |
| Galeria | Molduras, destaques e efeitos de Gallery | Grid editorial atual, mídias e textos alternativos do CMS |
| Booking | Painel e CTA de contato com a estética de transmissão | E-mail real via mailto e link do press kit |
| Rodapé | Marca, divisórias e tipografia do demo | Redes e dados reais de SiteSettings |
| Press kit | Mesma paleta, tipografia, componentes e detalhes de marca | Estrutura, metadata, biografias, fatos e arquivos existentes |

Paleta-base: space `#050a0e`, abyss `#020609`, teal `#0d7a7a`, electric
`#00e5ff`, acid `#aaff00`, texto `#e8f4f8`. Fontes da referência:
Orbitron, Space Grotesk e Share Tech Mono. Aplicar o sistema completo com
hierarquia e contraste; as superfícies sólidas do demo delimitam as seções.

## Limites

- Preservar a ordem atual: hero → música → biografia → vídeo → galeria → booking.
- Não transformar a aplicação inteira em SPA nem substituir Vinext/Cloudflare.
- Manter REST server-side, token privado, SEO, preview, webhook, cache e estados
  de indisponibilidade do CMS.
- Não copiar texto de gênero, datas, estatísticas, imagens ou redes fictícias.
- Não criar agenda, serviço de formulário, autenticação ou player de áudio novo.
- Não trocar os outros três demos nem alterar a referência escolhida.
- Não publicar durante esta etapa de planejamento.

## Arquitetura proposta

Manter `app/page.tsx` e `app/presskit/page.tsx` no servidor. Extrair componentes
visuais reutilizáveis para `app/components/`, passando somente dados serializáveis
e públicos às ilhas com `use client`.

Estrutura sugerida:

```text
app/components/brand/           # ScorpionIcon e wordmark SVG
app/components/hero/            # CosmicHero e animação de entrada
app/components/cosmic/          # NebulaBackground, StarField, fundo estático
app/components/navigation/      # navegação e menu móvel
app/components/sections/        # superfícies e decoração compartilhadas
app/styles/                    # tokens, efeitos e estilos por área
```

Usar Framer Motion para os movimentos que definem a referência e Three.js
somente na ilha da nebulosa. Fixar versões compatíveis na implementação após
validar o lockfile do demo; não copiar seu `package.json` inteiro. SVGs e estilos
decorativos não precisam do CMS. Carregar o motor WebGL progressivamente,
sem bloquear título, conteúdo ou CTA.

Separar o SVG estático de componentes animados de `brand.tsx`. Adaptar os
aliases de importação à configuração real do projeto. Evitar importar arquivos
de `references/` em produção: portar os componentes necessários e registrar
sua origem neste plano.

Substituir os seletores globais antigos de forma controlada. O CSS atual possui
regras sem camada para body, hero, nav e botões que podem sobrepor as utilities
Tailwind do demo. Migrar ambas as rotas em conjunto ao aplicar os tokens globais.

### Movimento e carregamento

- Manter entrada do wordmark, ripple e camadas cósmicas como características
  obrigatórias da versão completa; composição estática equivalente no fallback.
- O conteúdo inicial deve estar visível no HTML e sem JavaScript. Animações
  incrementais não podem deixar título/CTA permanentemente com opacity zero.
- Não impor o atraso artificial de 2,2 s do demo. A entrada começa quando a
  interface está pronta e independe da disponibilidade do WebGL.
- Respeitar prefers-reduced-motion também em JavaScript/canvas, não só no CSS:
  sem parallax, loops contínuos, glitch ou shockwave nesse modo.
- Sem WebGL ou em perda de contexto, usar fundo estático com nebulosa em
  gradientes e estrelas; não falhar a página.
- Limitar DPR/partículas no móvel, pausar loops com documento oculto e liberar
  listeners, RAF, geometria, materiais e renderer no unmount.
- Cursor customizado é acabamento final: apenas pointer fino e hover;
  preservar cursor nativo até o efeito estar pronto e em qualquer falha.

## Contrato de conteúdo

| Elemento visual | Fonte |
|---|---|
| Marca e nome acessível | `settings.artistName`; wordmark Scorpion usa o SVG da referência |
| Eyebrow | `page.heroKicker` |
| Título semântico único | `page.heroTitle`; manter leitura acessível junto ao wordmark decorativo |
| Tagline | `settings.tagline` |
| Texto complementar | `page.heroIntro` |
| Contato principal | `page.bookingCtaLabel` e âncora `#contact`; seção booking recebe esse ID |
| Ação secundária | Música em `#music`; press kit na navegação |
| Indicação de scroll | Destino `#about`, existente |
| Mídia atual do hero | Preservar no CMS; incorporar como camada sutil se não prejudicar a nebulosa, sem manter o recorte editorial antigo como foco do hero |
| Ticker | `page.tickerText`; transição abaixo do hero, com movimento reduzido respeitado |

Não adicionar campos inicialmente: o contrato existente é suficiente para a
primeira entrega. Não sobrescrever conteúdo para copiar slogans ou o gênero
do demo. Se um nome diferente de Scorpion for editado no CMS, renderizar texto
real, sem continuar exibindo o wordmark errado. Alterações de schema só entram
se uma necessidade concreta surgir e devem incluir seed/normalização/testes.

## Sequência de implementação

O acompanhamento detalhado está dividido em seis etapas, cada uma com tarefas,
entregável e critério de conclusão. Todas estão **não iniciadas**.

| Etapa | Documento | Dependência |
|---|---|---|
| 1 | [Baseline e inventário](./stages/01-baseline.md) | Nenhuma |
| 2 | [Fundação visual](./stages/02-fundacao-visual.md) | 1 |
| 3 | [Hero completo do demo 3 — obrigatório](./stages/03-hero-obrigatorio.md) | 2 |
| 4 | [Incorporação visual das seções da home](./stages/04-home.md) | 3 |
| 5 | [Harmonização visual do press kit](./stages/05-presskit.md) | 4 |
| 6 | [Acabamento e validação final](./stages/06-validacao.md) | 5 |

O resumo abaixo não substitui os checklists de cada etapa.

1. **Baseline e inventário.** Registrar capturas da home, press kit e demo 3
   em desktop e móvel, incluindo hero após entrada e estados interativos.
   Mapear links, assets/fontes e versões. Registrar tamanhos atuais de bundles
   e validar testes existentes antes de editar. Como o repositório está sem
   commits, criar um checkpoint versionado do estado funcional antes da migração,
   respeitando ignore de segredos, bancos, logs e builds.
2. **Fundação visual.** Portar SVG, tokens, fontes e superfícies; organizar CSS
   para evitar colisões e preparar ilhas cliente. Home e press kit permanecem
   renderizáveis e com conteúdo do CMS.
3. **Hero completo — primeiro marco revisável.** Implementar wordmark, sequência
   de entrada, nebulosa, estrelas, parallax, CTA e transição. Comparar com o demo
   nas mesmas dimensões e apresentar localmente antes de avançar o acabamento
   das demais áreas. Gate: o hero é reconhecível como o do demo 3, com dados reais.
4. **Home.** Aplicar SectionBlock e identidade às seções existentes, navegação,
   rodapé e estados de interação. Priorizar as características criativas
   identificadas, mantendo a organização que o usuário aprovou.
5. **Press kit.** Harmonizar a rota com os mesmos componentes e tokens;
   preservar downloads, mídias, fatos e legibilidade profissional.
6. **Acabamento e regressão.** Progresso de scroll e cursor quando adequados;
   validar desempenho, acessibilidade, hidratação e contrato editorial. Registrar
   evidências, origem dos componentes e atualizar o status do plano.

## Validação e critérios de aceite

- [ ] Hero obrigatório incorpora logo, composição, entrada, nebulosa, estrelas,
  CTA e profundidade da referência; não se limita a recolorir o hero atual.
- [ ] Comparação visual registrada em 1440×900 e 390×844, com revisão também
  em 768 px e 1920 px; sem corte do wordmark ou scroll horizontal.
- [ ] Home conserva todas as seções e sua ordem; press kit conserva seu conteúdo.
- [ ] A identidade do demo aparece também nos blocos, tipografia e transições.
- [ ] Todos os textos/destinos editoriais continuam vinculados ao Strapi.
- [ ] `#music`, `#about`, `#gallery`, `#contact` e `/presskit` funcionam;
  navegação móvel funciona por teclado e touch, com foco visível e fechamento.
- [ ] Áudio, vídeo, redes, e-mail e downloads apontam para destinos reais.
- [ ] HTML inicial legível, um h1 acessível por página, decoração ignorada por
  leitores de tela e ausência de erros de hidratação/console.
- [ ] Reduced motion, JavaScript desabilitado e WebGL indisponível mantêm a
  experiência legível e navegável; loops pausam/limpam corretamente.
- [ ] Capturas e traces em desktop/móvel verificam contraste, interação e scroll.
  Comparar bundle inicial com baseline; Three.js deve ficar em chunk separado
  do conteúdo inicial, e efeitos não devem causar tarefas longas recorrentes
  acima de 50 ms no perfil móvel registrado. Se houver, reduzir qualidade e repetir.
- [ ] Testes de contrato e smokes de `/`, `/presskit`, preview e webhook passam;
  acrescentar apenas verificações significativas dos novos comportamentos.
- [ ] Build existente continua produzindo artefato válido para o runtime atual.
- [ ] Evidências e limitações registradas antes de declarar a entrega concluída.

## Resultado esperado da próxima etapa

Primeiro entregar uma home local com o hero fiel à referência e conteúdo real;
depois concluir a identidade das seções e do press kit. Hospedagem de produção
do CMS permanece uma iniciativa separada do trabalho visual.
