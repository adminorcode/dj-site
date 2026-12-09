# Etapa 4 — Entrada das seções

**Status:** Não iniciada  
**Dependência:** etapa 1 (depois da 3, para usar a intensidade aprovada)  
**Critérios:** AC-08 e parte do AC-12

## Entregável

Cada seção entra uma vez:

- o marcador acende;
- o título é revelado pela máscara;
- o rótulo vertical é digitado;
- listas, linhas e fotos entram em sequência.

## Tarefas

- [ ] Aplicar `reveal()` nos elementos da tabela do
  [FRONTEND.md](../FRONTEND.md#entradas-ac-08): título de seção, música,
  sobre, live sets, agenda, galeria e merch. O índice fica limitado a 5.
- [ ] `--sc-chars` no `.sc-movement`, em todos os widgets que o imprimem
  (título de seção, Live sets e Agenda).
- [ ] `motion.css`:
  - animações do grupo `.sc-head` (marcador, título, rótulo);
  - escalonamento por `--sc-i`.
- [ ] Conferir a direção da digitação do rótulo vertical
  (`rotate(180deg)`) numa captura.
- [ ] Conferir que tabelas (`tr`) com `translate` não alteram a largura das
  colunas nem a versão empilhada do celular da agenda.
- [ ] `motion.spec.mjs`: teste 3. Rodar de novo o teste 2 (primeira dobra
  e `/#live`).
- [ ] Rodar `i18n.spec.mjs`: os atributos novos não podem quebrar o dicionário
  do TranslatePress nem as traduções de `alt` e `aria-label`.

## Pronto quando

- Os testes 2 e 3 passam nos três projetos.
- `i18n.spec.mjs` está verde.

## Evidências

A preencher na execução.
