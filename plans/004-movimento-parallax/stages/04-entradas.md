# Etapa 4 — Entrada das seções

**Status:** Concluída em 2026-12-10  
**Dependência:** etapa 1 (depois da 3, para usar a intensidade aprovada)  
**Critérios:** AC-08 e parte do AC-12

## Entregável

Cada seção entra uma vez:

- o marcador acende;
- o título é revelado pela máscara;
- o rótulo vertical é digitado;
- listas, linhas e fotos entram em sequência.

## Decisões

- **Intensidade:** como o parallax da etapa 3 só foi aprovado depois de
  ficar bem mais forte, as entradas partem de 48 px de deslocamento
  (`--sc-reveal-y`), 700 ms (o teto do AC-08) e 90 ms de escalonamento.
- **Transição só no `.is-in`:** esconder é instantâneo e só a entrada anima.
  Assim, ligar a chave `sc-motion` nunca faz o conteúdo sumir com fade-out
  (aparecia no Firefox).
- **Chegada da página:** até 500 ms depois do `load`, o que aparece entra sem
  transição (classe `sc-instant`). Isso cobre a âncora (`/#live`), que o
  navegador refaz no `load`, e a rolagem restaurada na recarga. Os elementos
  dentro do alvo da âncora também entram já revelados.
- **Cabeçalho:** o grupo `.sc-head` fica parado e só os filhos animam. O
  cabeçalho compacto da galeria não entra (fora da tabela do FRONTEND.md).
- **Índices:** a primeira peça de cada widget é 0 e as linhas/itens seguem a
  partir de 1, até 5.
- **Rótulo vertical:** conferido no navegador que, com metade do recorte, a
  parte visível é a de baixo, onde está a primeira letra. O texto aparece na
  ordem de leitura.
- **Teste de rolagem:** o `scrollTo` dos testes repete até chegar à posição;
  no Firefox, dois quadros depois a posição ainda podia ser outra, e o teste
  da linha de sinal falhava em `#music`.

## Tarefas

- [x] `Base::reveal()` nos elementos da tabela do
  [FRONTEND.md](../FRONTEND.md#entradas-ac-08): cabeçalhos de seção, Live sets
  e Agenda; lançamento e faixas da Música; figura e texto do Sobre; destaque
  e lista do Live sets; próximo show e datas da Agenda; fotos da galeria;
  cartões do Merch.
- [x] `Base::movement()` imprime `--sc-chars` com `mb_strlen` nos três
  widgets que têm o rótulo.
- [x] `motion.css`: marcador (`scale` e brilho no `::after`, com cor de tinta
  no papel), título com `clip-path` e `translate`, rótulo com
  `steps(var(--sc-chars))`, escalonamento por `--sc-i`, `sc-instant` e
  impressão sem recortes.
- [x] Direção da digitação do rótulo conferida.
- [x] Largura das colunas das tabelas igual antes e depois da entrada
  (teste novo).
- [x] `motion.spec.mjs`: testes 2 e 3, teste das tabelas, opacidade 1 sem JS
  e com reduced motion, widget parado já revelado.
- [x] `i18n.spec.mjs` verde.

## Pronto quando

- [x] Os testes 2 e 3 passam nos três projetos.
- [x] `i18n.spec.mjs` está verde.

## Evidências

Revisão: [`evidence/etapa4-review.json`](../evidence/etapa4-review.json),
validada com `validate_review.py --require-evidence`.

| Comando (em `wordpress/`) | Resultado |
|---|---|
| `npm run assets:build` | `build/motion.js` com 2,3 KB |
| `npm run test:ui -- tests/motion.spec.mjs tests/i18n.spec.mjs tests/home.spec.mjs` | 56 passed, 3 skipped, 7 failed (premissas dos testes novos e o `scrollTo` no Firefox; corrigidos) |
| `npm run test:ui -- tests/motion.spec.mjs -g "primeira dobra\|entradas acontecem\|linha de sinal"` | 8 passed, 1 failed (Firefox, linha de sinal) |
| `npm run test:ui -- tests/motion.spec.mjs --project firefox` | 14 passed |
| `npm run test:ui -- tests/motion.spec.mjs --project desktop --project mobile` | 28 passed |
