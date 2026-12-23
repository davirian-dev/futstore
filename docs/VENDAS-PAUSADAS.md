# FutStore — vendas pausadas (interruptor único)

Decisão do Davi em 23/12/2026: **pausar a venda**. A vitrine continua no ar;
checkout, Pix, carrinho de compra e pedido pelo WhatsApp ficam desligados,
com aviso honesto na UI e sem data prometida pra voltar. Nada foi apagado:
catálogo, preços, painel e código de checkout seguem no repo.

## Interruptor

Uma linha só, no topo do `index.html`:

```js
window.FUTSTORE_VENDAS_ATIVAS = false; // pausado
```

- `false` (atual): banner "Vendas pausadas", botões de compra/checkout/Pix
  desabilitados e rotulados, guardas em `app.js` barram adicionar ao
  carrinho, checkout, geração de payload Pix, cupom, pedido no painel e
  compra pelo WhatsApp — mesmo chamando a função direto no console.
  Carrinho antigo salvo no navegador continua visível, sem finalizar.
  WhatsApp de dúvidas, rastreio de pedido antigo e ficha/alerta seguem.
- Religar **só com OK do Davi**: trocar para `true` nessa linha, commitar
  e publicar (deploy da branch `master`). Nenhuma outra mudança é
  necessária; conferir depois vitrine, carrinho e checkout abrindo.

## Prova da pausa (23/12/2026)

Teste clicando em 390px (local e ao vivo): card sem botão de compra ativo,
modal do produto com botões desabilitados, carrinho com aviso e checkout
desabilitado, chamada direta das funções bloqueada com aviso, payload Pix
vazio e nenhuma requisição de pagamento/QR gerada.
