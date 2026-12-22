# Comentário → DM FutStore (pronto, não ativado — 22/12/2026)

## Gate antes de ativar
1. manychat-proprio persistindo lead + opt-out (SQLite + backup); restart não pode apagar SAIR.
2. Teste ponta a ponta numa conta/post controlado: comentário → DM → link abre produto certo → SAIR bloqueia novo DM.
3. Conta/permissões Meta conferidas pelo Davi; sem senha/token em chat ou print.

## Gatilhos
- `MANTO` → link geral com origem: https://loja.davirian.live/?utm_source=instagram&utm_medium=dm&utm_campaign=manto&ref=instagram
- Nome do time (Bahia, Vitória, Flamengo, Brasil, Real Madrid, Barcelona, Manchester City, PSG)
  → link direto do produto com `?produto=<slug>&utm_source=instagram&utm_medium=dm&ref=instagram`
  (slugs reais em `produtos.json`; não inventar produto).
- `TAMANHO` → https://loja.davirian.live/#quiz-tamanho
- `FICHA` → https://loja.davirian.live/#ficha-torcedor
- `SAIR` → opt-out imediato e persistido, sem nova mensagem promocional.

## Textos DM (curtos, 1 CTA)
MANTO:
> Salve! Aqui é a FutStore Brasil 👕
> Catálogo, tamanhos e preços: <link>
> Peça inspirada, sem licença oficial. Frete/prazo a loja confirma no WhatsApp antes de tu pagar.
> Quer parar de receber? Responde SAIR.

Time:
> Salve! O manto que tu pediu tá aqui: <link-direto>
> Confere tamanho/versão na página. Dúvida de medida, chama no WhatsApp da loja.
> Pra parar: SAIR.

TAMANHO:
> Faz o quiz rápido de tamanho (3 toques, sem cadastro): <link>
> Se ficar entre dois tamanhos, a loja confirma contigo no WhatsApp.

## Regras
- 1 DM por gatilho, sem sequência de cobrança e sem disparo pra quem não comentou.
- Nada de preço/prazo/frete no DM além do que a página mostra na hora.
- Registrar só: gatilho, produto, data, opt-out. Sem dado sensível.
- Métrica: comentários → DMs → cliques (UTM) → WhatsApp (origem já entra na mensagem).
