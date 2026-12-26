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
- Religar **só com OK do Davi** e só depois do checklist de pré-reabertura
  abaixo; aí trocar para `true` nessa linha, commitar e publicar (deploy
  da branch `master`) e conferir vitrine, carrinho e checkout abrindo.

## Checklist de pré-reabertura (26/12/2026)

1. **Firestore fechado de verdade**: publicar as regras deny-all de
   `firestore.rules` no projeto Firebase (passo a passo em
   `docs/SEGURANCA-PAINEL.md`) e provar HTTP 403 sem login em
   `futstore_pedidos`. Em 26/12/2026 ainda respondia 200 (coleção vazia) —
   venda não reabre antes do 403 provado.
2. **Chave Pix fora do JS**: a chave foi retirada do `app.js` público em
   26/12/2026 (fail-closed: sem chave configurada, nenhum payload é
   gerado). Configurar por caminho não público (servidor/config) com OK
   do Davi antes de religar; nunca voltar a colar a chave no JS público.
3. **Cupons**: os hashes de cupom de sócio seguem no JS (não rotacionados
   sem decisão do Davi). Antes de reabrir, rotacionar os códigos e/ou
   validar cupom no servidor — hash em código curto é quebrável offline.
4. **Copy de pausa**: banner de pausa em `termos.html`/`privacidade.html`
   e avisos condicionais à trava na vitrine/rodapé/WhatsApp/ficha saem ou
   são revisados na reabertura (os condicionais somem sozinhos ao religar
   a flag; os banners estáticos das páginas legais, não).

## Prova da pausa (23/12/2026)

Teste clicando em 390px (local e ao vivo): card sem botão de compra ativo,
modal do produto com botões desabilitados, carrinho com aviso e checkout
desabilitado, chamada direta das funções bloqueada com aviso, payload Pix
vazio e nenhuma requisição de pagamento/QR gerada.
