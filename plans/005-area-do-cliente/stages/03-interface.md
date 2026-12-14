# Etapa 3 — Interface da área do cliente

**Status:** Concluída, sem commit (aguardando o usuário)  
**Dependência:** 005.1 e 005.2  
**Critérios:** AC-08, mais a parte visível de AC-05, AC-06 e AC-07

## Entregável

Login, lista e detalhe no visual D2 da loja, conforme o
[FRONTEND.md](../FRONTEND.md), em desktop e celular.

## Tarefas

- [x] `Shop::is_shop_page()` inclui `meus-pedidos`, com a topbar, o fundo e as
  fontes da loja.
- [x] `assets/css/customer.css`, enfileirado só na página.
- [x] Login com os estados enviando, link enviado (reenviar depois de 60 s),
  limite, link inválido e e-mail inválido.
- [x] Lista com os cartões (chip da etapa, mini barra, previsão) e o estado
  vazio.
- [x] Detalhe com:
  - o stepper responsivo com `aria-current`;
  - o cartão de previsão;
  - o rastreio com o botão copiar;
  - as peças com selo e progresso;
  - o resumo e o contato;
  - o aviso de problema.
- [x] JavaScript mínimo, como melhoria progressiva: o botão desabilitado ao
  enviar, o contador do reenviar e o copiar.
- [x] Reduced motion; foco visível; nada de rolagem horizontal de 360 a
  1440 px.

## Critério de conclusão

As capturas `005-*` em desktop e mobile são aprovadas na revisão visual.

## Evidências

Base `727694a`, branch `codex/005-area-do-cliente`, mudanças locais sem commit
(fingerprint do `git diff -- wordpress`: `4c93fdb3…68b70238`, inclui as etapas
1, 2 e 4), em 2026-12-14.

- Revisão visual no navegador em 1440, 900, 760 e 375 px: login, lista e
  detalhe (produção, enviado, cancelado, não pago). Sem rolagem horizontal.
- Specs da etapa 3 (desktop e mobile), todas verdes na rodada final:
  - detalhe em produção: etapa atual com `aria-current`, 2 etapas com data,
    previsão automática, "2 de 3 peças prontas", selos, resumo, endereço, sem o
    título do tema; pulso desligado com reduced motion; foco visível no Tab;
  - detalhe enviado: rastreio com link para os Correios e "Copiar" →
    "Copiado", previsão manual (3 fev 2027), todas as peças prontas;
  - cancelado (aviso, sem stepper nem selos), não pago ("A definir") e lista
    vazia com link para a loja;
  - login: botão limão, "Enviando…" ao enviar, reenviar travado por 60 s.
- Capturas: `wordpress/.local/evidence/005-{login,link-enviado,lista,detalhe-producao,detalhe-enviado,cancelado}-{desktop,mobile}.png`.

Decisões tomadas na execução:

- O tema pintava `<button>` de rosa com cantos arredondados; o `customer.css`
  repõe o estilo D2 dos botões dentro da área.
- O nome gravado no item de variação trazia HTML (`<span> - </span>P`); a
  área mostra o nome do produto, com tamanho e estampa abaixo.
- Selos e contador de peças só aparecem com o pedido pago e não enviado;
  depois do envio todas contam como prontas; antes do pagamento ou fora do
  fluxo, não aparecem.
- `customer.js` (esbuild, `assets/build/customer.js`, `defer`) é só melhoria
  progressiva: sem ele o formulário e a página funcionam.
