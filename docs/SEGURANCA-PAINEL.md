# Segurança do Painel dos Sócios — FutStore

Correção de 18/12/2026. O PIN antigo ficava no código público: **trate os PINs
antigos como vazados**. Não reutilize nenhum deles como senha em lugar nenhum.

O que o código já faz agora:

- Painel sem PIN, sem pedidos fictícios e sem flag de acesso no navegador.
- Login de verdade com Firebase Auth (e-mail/senha) em `/painel`.
- Checkout grava na nuvem só o resumo do pedido (item, valor, sócio, status).
  Nome, WhatsApp, CPF, CEP e endereço **não** são gravados no site/Firestore;
  seguem só na mensagem de comprovante do WhatsApp da loja.
- CPF virou opcional no checkout.

## O que o Davi precisa fazer no console do Firebase (uma vez)

Projeto: o mesmo do `firebaseConfig` do site (compartilhado com outros apps —
cuidado para não mexer nas regras/usuários dos outros projetos).

1. **Ativar o login**
   - Firebase Console → Authentication → Sign-in method → ativar
     **E-mail/senha**.
   - Authentication → Settings → User actions → **desativar** "Enable
     create (sign-up)" para ninguém se cadastrar sozinho. (Se essa opção
     afetar outro app do mesmo projeto que usa cadastro público, não desative:
     nesse caso a proteção é a lista de UIDs nas regras, passo 3.)

2. **Criar os usuários dos sócios**
   - Authentication → Users → Add user: um e-mail/senha forte para cada sócio.
     Senha nova, longa, **sem reaproveitar o PIN antigo**.
   - Anote o **UID** de cada usuário criado (coluna User UID).

3. **Publicar as regras do Firestore**
   - Abra `firestore.rules` deste repo e troque
     `SUBSTITUIR_UID_SOCIO_1/2/3` pelos UIDs reais.
   - Firebase Console → Firestore Database → Rules: **mescle** o bloco
     `match /futstore_pedidos/...` (e as funções `ehSocio` /
     `pedidoResumoValido`) nas regras que já existem. Não apague regras de
     outras coleções de outros apps.
   - Publish.

4. **Testar**
   - Abrir `loja.davirian.live/painel` deslogado: tem que pedir e-mail/senha.
   - Entrar com um sócio: painel abre e lista os pedidos (pode estar vazio).
   - Fazer um pedido de teste na loja: no painel aparece só item/valor/sócio,
     sem nome/CPF/endereço. Depois apague o pedido de teste no console.
   - Sem login, a coleção `futstore_pedidos` não pode ser lida.

## Resíduos conhecidos

- **Histórico do GitHub**: o repo é público e o histórico antigo ainda contém
  os PINs e os pedidos fictícios. Tornar o repo privado não desfaz quem já
  viu. Rotacionar os PINs (não usar mais) é o essencial; limpar o histórico
  é opcional e só com aprovação do Davi.
- **Regras publicadas**: o arquivo `firestore.rules` no repo não muda nada
  sozinho — só vale depois do passo 3 no console.
- **Spam de pedido falso**: o checkout público ainda cria o resumo validado;
  alguém mal-intencionado pode criar pedidos falsos sem dado pessoal. Se isso
  virar problema, o próximo passo é App Check/Turnstile ou gravar via backend.
- **Turnstile no login**: não entrou porque depende de criar as chaves no
  Cloudflare. O Firebase Auth já limita tentativas de login; Turnstile seria
  camada extra.
