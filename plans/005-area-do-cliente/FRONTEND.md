# Frontend — Área do cliente

## Fluxos e componentes

Uma página, `/meus-pedidos/` (e `/en/meus-pedidos/`), renderizada pelo shortcode
`[scorpion_orders]` em PHP. Ela entra em `Shop::is_shop_page()`, então ganha:

- a barra superior da loja, com logo, Música, Loja, Press kit, **Meus
  pedidos**, PT · EN e Carrinho;
- o fundo preto e as fontes Archivo e JetBrains Mono;
- o `shop.css`, mais o novo `assets/css/customer.css`, enfileirado só nessa
  página.

Os tokens são os de `assets/css/site.css`: `--sc-abyss`, `--sc-space`,
`--sc-light`, `--sc-muted`, `--sc-dim`, `--sc-cyan` (estado atual), `--sc-lime`
(ação e concluído), `--sc-mono` (rótulos, números, datas).

```
Sem sessão ──► Login ──(envia)──► "Link enviado" ──(abre o e-mail)──► Lista ──► Detalhe
                 ▲                                                     │
                 └───────────── Sair / link inválido ◄─────────────────┘
```

### Login

- Um cartão centralizado, até 440 px, sobre o fundo estrelado `sc-stars`, já
  usado nas seções.
- Rótulo mono "ÁREA DO CLIENTE"; título "Acompanhe seu pedido"; texto curto:
  "Informe o e-mail usado na compra. Enviamos um link de acesso, sem senha."
- Campo de e-mail com `<label>` visível, `autocomplete="email"` e
  `inputmode="email"`; honeypot escondido fora da tela.
- Botão limão "Enviar link de acesso", com a largura toda no celular.

### Lista

- Cabeçalho: "Seus pedidos", o e-mail da sessão em mono e o botão secundário
  "Sair".
- Um cartão por pedido, inteiro clicável (link no número):
  - linha 1: "Pedido #123" e o chip da etapa (cor por etapa; vermelho
    apagado para problema);
  - linha 2, em mono: a data, a quantidade de peças e o total;
  - mini barra de 5 segmentos com a etapa atual;
  - "Previsão: 12 jan 2027", quando houver.

### Detalhe

Ordem no celular, de cima para baixo. No desktop, duas colunas: o principal à
esquerda e o resumo à direita, fixo ao rolar.

1. "← Seus pedidos", "Pedido #123" e a data da compra.
2. Aviso de problema, quando cancelado, reembolsado ou falhou. O aviso
   substitui o stepper e explica o que aconteceu, com o link de contato.
3. **Stepper** das 5 etapas:
   - horizontal a partir de 783 px, vertical abaixo disso;
   - concluída: círculo limão com ✓ e a data em mono;
   - atual: anel ciano com pulso suave e o rótulo em negrito;
   - futura: contorno `--sc-dim`.
   - A lista é um `<ol>` com `aria-current="step"` na etapa atual.
4. **Cartão de previsão:** rótulo mono "PREVISÃO DE ENTREGA" e a data grande
   em Archivo, mais uma nota conforme a origem:
   - automática: "estimativa: produção + envio";
   - manual: sem nota;
   - pendente: "definida após a confirmação do pagamento";
   - entregue: "Entregue em …".
5. **Rastreio**, a partir de "Enviado": o código em mono, o botão "Copiar"
   (melhoria progressiva) e o link "Rastrear envio ↗" (`target="_blank"`,
   `rel="noopener"`).
6. **Peças:** o cabeçalho "Peças" com "2 de 3 peças prontas" e uma barra de
   progresso (`<progress>` com rótulo). Em cada item:
   - miniatura 64 px, com o enquadramento do `Merch_Frame` quando existir;
   - nome, "Tamanho: M · Estampa: Escorpião claro" e "Qtd. 1";
   - selo "Pronta" (limão) ou "Em produção" (contorno).
7. **Resumo:** subtotal, frete, total, forma de pagamento e endereço de
   entrega.
8. "Dúvidas sobre o pedido? Fale com a gente", com link para o contato da home.

## Estados e interação

| Estado | Onde | Comportamento |
|---|---|---|
| Enviando | Login | Botão desabilitado com "Enviando…" (JS mínimo; sem JS, o envio comum funciona) |
| Link enviado | Login, `?enviado=1` | O cartão troca para "Confira seu e-mail" e repete o e-mail digitado só se ele veio do POST, não da URL. "Reenviar" fica liberado depois de 60 s (contador com JS; sem JS, o link já aparece liberado e o limite do servidor protege) |
| Limite | Login, `?enviado=limite` | "Muitas tentativas. Tente de novo em alguns minutos." |
| Link inválido | Login, `?erro=link` | Alerta "Este link expirou ou já foi usado. Peça um novo abaixo." |
| E-mail inválido | Login | Erro ligado ao campo por `aria-describedby`, com o foco de volta no campo |
| Vazio | Lista | "Nenhum pedido encontrado para este e-mail." e um botão para a Loja |
| Pedido alheio | Detalhe | Redirect para a lista, sem mensagem que revele o pedido |
| Problema | Detalhe | Aviso no lugar do stepper |

Outros requisitos:

- **Mensagens** em `role="status"` (sucesso) ou `role="alert"` (erro).
- **Teclado:** a ordem do foco segue a leitura, todo link e botão tem foco
  visível (`outline` ciano do `shop.css`) e o cartão da lista inteiro clicável
  usa um link real.
- **Movimento:** o pulso da etapa atual e as transições ficam dentro de
  `@media (prefers-reduced-motion: no-preference)`.
- **Responsivo:** de 360 a 1440 px sem rolagem horizontal. O código de
  rastreio quebra com `overflow-wrap: anywhere`. O resumo vira bloco abaixo
  das peças no celular.
- **Tema:** só o escuro D2, porque o produto não oferece outro tema na loja.
- **i18n:**
  - strings no código em inglês, com `__()` no domínio `scorpion-core`;
  - pt-BR em `languages/scorpion-core-pt_BR.l10n.php`;
  - em `/en/`, o TranslatePress usa o dicionário `seed/i18n/en_US.json`;
  - datas por `wp_date()` no idioma corrente;
  - valores por `wc_price()`;
  - nomes de produto e atributos já traduzidos pela etapa 003.5.

## Pontos de entrada

- `Shop::topbar()`: "Meus pedidos" depois de "Press kit".
- O menu do hero, em `includes/widgets/class-cosmic-hero.php`, e a barra do
  press kit, no seed `pages`, com versão nova.
- A página de obrigado: um cartão D2 "Acompanhe seu pedido", com o botão para
  `/meus-pedidos/`.
- Os e-mails do cliente: o parágrafo e o link depois da tabela do pedido.

## Testes e critérios

Specs e capturas em [PLAYWRIGHT.md](./PLAYWRIGHT.md). A revisão visual das
capturas `005-*` em desktop e mobile faz parte do AC-08.
