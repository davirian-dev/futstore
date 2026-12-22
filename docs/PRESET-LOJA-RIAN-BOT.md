# Preset loja FutStore — especificação pro Rian Bot (não implementado nesta frente)

## Gates
- Número dedicado de venda da FutStore, aquecido; nunca número pessoal do Davi nem número do Club/FutGamer.
- Opt-out persistido (SAIR vale após restart), lista de alerta só com consentimento registrado (data, interesse, origem).
- Sem disparo em massa, sem comando de dono visível pro cliente, sem destacar IA na venda, zero +18/Club.
- Humano fecha venda/pagamento; bot organiza triagem, ficha, status e alerta manual aprovado.

## Comandos/fluxos (cliente, PV)
- `!loja` / `!manto` → menu curto: catálogo, tamanho, ficha/alerta, meu pedido, falar com humano.
- `!catalogo [time]` → link direto do site com origem bot (`?produto=<slug>&utm_source=whatsapp&utm_medium=bot&ref=futgamer` quando vier da comunidade; slug real de produtos.json).
- `!tamanho` → link do quiz + tabela resumida; dúvida cai pra humano.
- `!ficha` → coleta no privado: time, tamanho, versão, rival proibido, bairro/cidade opcional, interesses; confirma resumo antes de salvar.
- `!alerta` → opt-in explícito (reposição/lançamento/retrô) com texto de consentimento igual ao site; `SAIR` cancela na hora.
- `!pedido FUT-...` → status somente do que a loja registrou; sem rastreio inventado. Sem registro, chama humano.
- `!humano` → handoff imediato, bot silencia na conversa até a loja liberar.

## Comandos (loja/admin, escondidos do cliente)
- `!alertas [time]` → lista opt-ins daquele time/interesse pra envio manual aprovado, 1 a 1, com registro de envio.
- `!reposicao <slug>` → prepara rascunho de aviso (produto, tamanho, link direto) e só envia após confirmação humana.
- `!optouts` → confere bloqueios; quem deu SAIR nunca entra em lista.

## Textos-base
Alerta (manual, só opt-in):
> Salve! Tu pediu alerta da FutStore e chegou reposição/lançamento do teu time no teu tamanho.
> Vê aqui: <link-direto> — disponibilidade e prazo a loja confirma contigo antes de pagar.
> Pra parar: SAIR.

## Integração com o site
- Site já entrega ficha estruturada e origem na mensagem; bot deve ler esse formato sem pedir tudo de novo.
- Eventos do site (`ficha_salva`, `alerta_optin`) são só funil; a lista oficial de alerta nasce do consentimento no WhatsApp.
- Cupons de canal do site (FUTGAMER/YOUTUBE/...) são rastreio 0%; desconto novo só com decisão comercial do Davi.
