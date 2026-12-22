# FutStore Lote B — ficha, alerta, afiliado, DM e preset loja (22/12/2026)

## No ar no site
- `#ficha-torcedor`: time, tamanho, versão, rival proibido, bairro/cidade opcional, interesses (reposição/lançamento/retrô) e consentimento explícito.
- Ficha salva **só no navegador** (`localStorage`), sem backend, sem nome/telefone/documento/endereço completo. Botão **Apagar ficha** limpa o aparelho.
- Alerta é **opt-in manual pelo WhatsApp**: botão monta mensagem estruturada; nada de disparo automático prometido. Cancelamento: responder **SAIR** na conversa (a loja remove da lista manual dela).
- Ficha reaproveitada nas mensagens de pedido (carrinho, produto direto e comprovante Pix).
- Eventos dataLayer sem dado pessoal: `ficha_salva`, `ficha_apagada`, `alerta_optin` (+ `cta_whatsapp` contexto `ficha_alerta`). Bairro/cidade nunca vai pro evento.

## Vitrine “oficial em promoção” — DESLIGADA de propósito
Motivo: nenhuma tag/link afiliado do Davi confirmado nem item/preço conferido nesta frente.
Estrutura pronta e oculta em `index.html#oficial-promocao` + `OFERTAS_AFILIADAS` em `app.js`.
Pra ligar, preencher 1 item real por vez:
```js
{ nome:"Nome exato do produto", loja:"Mercado Livre", preco:"R$ 000,00",
  link:"https://link-afiliado-confirmado-do-davi", conferidoEm:"DD/MM/AAAA" }
```
Regras: link https do Davi, preço conferido no dia, selo “Publicidade (link de afiliado)” já renderiza,
`rel="sponsored noopener"`, evento `clique_afiliado`. Sem item válido, a seção continua oculta.
Gate do Davi: confirmar tag ML/Shopee no painel dele (nunca colar valor em chat/print) e aprovar o 1º item.

## Comentário → DM — pronto, NÃO ativado
Pacote em `docs/COMENTARIO-DM-MANTO.md`.
Gate: manychat-proprio sem persistência provada de leads/opt-out (restart apaga opt-out, pente-fino 21/12).
Ativar só depois de persistir lead/opt-out (SQLite+backup) e testar comentário→DM→SAIR ponta a ponta.

## Preset loja do Rian Bot — especificação pronta, bot intocado
Spec em `docs/PRESET-LOJA-RIAN-BOT.md` pra frente Bot implementar isolado.
Gate: número dedicado de venda (não pessoal, não Club/FutGamer), opt-out persistido, sem disparo em massa,
sem comando de dono vazando, sem destacar IA.
