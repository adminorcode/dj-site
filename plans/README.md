# Planos de execução

Esta pasta é a fonte de verdade para iniciativas técnicas e de produto do site.
O formato é inspirado no `Plans/` do JourneyCore, mas não depende de ClickUp ou
de qualquer outro gerenciador externo.

## Estrutura

```text
plans/
├── README.md
├── STATUS.md
└── <id>-<slug>/
    ├── README.md
    ├── ARCHITECTURE.md
    ├── CONTENT_MODEL.md
    ├── IMPLEMENTATION_GUIDE.md
    └── TESTING.md
```

Nem todo plano precisa de todos os documentos. O `README.md` da iniciativa é
obrigatório; os demais são criados quando o assunto justificar a separação.

## Convenções

- Diretórios usam `NNN-kebab-case`, começando em `001`.
- Branches, quando existirem, devem usar o mesmo nome do diretório.
- Documentos e critérios de aceite são escritos em pt-BR.
- `plans/STATUS.md` é o índice consolidado e prevalece sobre status antigos nos
  documentos individuais.
- O plano registra decisões e limites; o código continua sendo a fonte de
  verdade da implementação.
- Escopo solicitado é obrigatório. Ideias adicionais ficam explicitamente fora
  de escopo até serem aprovadas.
- Integrações externas, como ClickUp, são opcionais. A ausência delas nunca
  bloqueia criação, execução ou conclusão de um plano.

## Ciclo de execução

1. Criar o diretório da iniciativa e seu `README.md`.
2. Registrar contexto atual, estado alvo, escopo e fora de escopo.
3. Detalhar arquitetura, modelo de dados e etapas somente quando necessário.
4. Executar por fases pequenas, respeitando os gates de cada fase.
5. Atualizar checklists e `STATUS.md` ao concluir um marco.
6. Preservar o plano após a entrega como histórico de decisões.

## Estados permitidos

- `Proposto`: ainda precisa de validação de escopo ou decisão.
- `Pronto`: suficientemente definido para começar.
- `Em andamento`: possui implementação ativa.
- `Bloqueado`: depende de uma decisão ou recurso externo identificado.
- `Concluído`: critérios de aceite satisfeitos e validação registrada.
- `Cancelado`: encerrado sem implementação; o motivo deve ser documentado.

## ClickUp e outros trackers

O campo de ticket externo é opcional. Quando não houver tracker, use `N/A` e
mantenha a rastreabilidade pelo diretório, branch e commits. Se uma ferramenta
for adotada no futuro, ela deve apontar para estes documentos, não substituí-los.

