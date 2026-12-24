# Segurança do Painel dos Sócios — FutStore

Correção de 18/12/2026, atualizada em 24/12/2026. O PIN antigo ficava no
código público: **trate os PINs antigos como vazados**. Não reutilize nenhum
deles como senha em lugar nenhum.

## Estado atual (24/12/2026)

- **Vendas pausadas** por decisão do Davi (23/12/2026): vitrine no ar,
  checkout/Pix desabilitados (`FUTSTORE_VENDAS_ATIVAS = false`).
- Painel sem PIN, sem pedidos fictícios e sem flag de acesso no navegador.
  Login preparado com Firebase Auth (e-mail/senha) em `/painel`.
- Checkout, quando ativo, grava na nuvem só o resumo do pedido (item, valor,
  sócio, status). Nome, WhatsApp, CPF, CEP e endereço **não** são gravados
  no site/Firestore; seguem só na conversa do WhatsApp da loja.
- **Achado da revisão cruzada (23–24/12/2026):** a coleção
  `futstore_pedidos` ainda respondia **leitura anônima** (GET sem
  credenciais retornou HTTP 200; na conferência de 24/12 a coleção estava
  vazia, nenhum dado de pedido foi exposto nessa checagem). As regras deste
  repo nunca foram publicadas no console — arquivo no repo não muda nada
  sozinho.
- Como ainda **não existem UIDs reais de sócios** no Firebase Auth e a
  venda está pausada, `firestore.rules` agora é **fechada para qualquer
  cliente** (`allow read, write: if false` em `futstore_pedidos`).
  Administração, se precisar, só pelo Firebase Console.

## Publicar o fechamento (uma vez, ~2 minutos no console)

Projeto: `davirianapps`, o mesmo do `firebaseConfig` do site — é
**compartilhado com outros apps**, cuidado para não mexer nas regras dos
outros projetos.

1. Firebase Console → projeto `davirianapps` → **Firestore Database** →
   aba **Rules**.
2. **Mescle** o bloco abaixo nas regras que já existem, dentro de
   `match /databases/{database}/documents { ... }`. Não apague regras de
   outras coleções de outros apps; se já existir um bloco
   `match /futstore_pedidos/...`, substitua só ele:

   ```
   match /futstore_pedidos/{pedidoId} {
     allow read, write: if false;
   }
   ```

   Se as regras atuais forem um curinga aberto do tipo
   `match /{document=**} { allow read, write: if true; }`, o bloco acima
   **não** fecha nada sozinho (regra permissiva de outro match continua
   valendo): nesse caso é preciso fechar o curinga também, revisando antes
   quais coleções dos outros apps dependem dele.
3. **Publish** e aguarde a propagação (geralmente menos de 1 minuto).
4. **Provar sem expor dado nenhum** (só o código HTTP interessa):

   ```
   curl -s -o /dev/null -w "%{http_code}\n" "https://firestore.googleapis.com/v1/projects/davirianapps/databases/(default)/documents/futstore_pedidos?pageSize=1"
   ```

   Esperado depois de publicar: **403** (antes: 200). Não cole o corpo da
   resposta em chat/print.

## Para reabrir vendas no futuro (nesta ordem)

1. Firebase Console → **Authentication** → Sign-in method → ativar
   **E-mail/senha**. Em Settings → User actions, avaliar desativar
   "Enable create (sign-up)" — só se nenhum outro app do mesmo projeto
   depender de cadastro público.
2. Authentication → Users → Add user: um e-mail/senha forte para cada
   sócio, **sem reaproveitar o PIN antigo**. Anote o **UID** de cada um.
3. Troque o bloco fechado pelas regras de sócio: leitura/alteração/
   exclusão somente com `request.auth.uid` na lista de UIDs reais, e
   criação pública apenas do resumo validado (campos e validações
   descritos no comentário de `firestore.rules`).
4. Publish, prove **403 sem login**, entre no `/painel` com um sócio e
   confira a listagem.
5. Só depois religue o checkout (`FUTSTORE_VENDAS_ATIVAS = true`) e faça
   um pedido de teste, conferindo que no painel aparece só
   item/valor/sócio, sem nome/CPF/endereço. Apague o pedido de teste no
   console.

## Resíduos conhecidos

- **Histórico do GitHub**: o repo é público e o histórico antigo ainda
  contém os PINs e os pedidos fictícios. Tornar o repo privado não desfaz
  quem já viu. Rotacionar os PINs (não usar mais) é o essencial; limpar o
  histórico é opcional e só com aprovação do Davi.
- **Regras publicadas**: só vale o que foi publicado no console (passo
  acima). Sem publicar, a coleção continua legível anonimamente.
- **Spam de pedido falso** (quando reabrir): a criação pública do resumo
  validado permite pedidos falsos sem dado pessoal. Se virar problema, o
  próximo passo é App Check/Turnstile ou gravar via backend.
- **Turnstile no login**: não entrou porque depende de criar as chaves no
  Cloudflare. O Firebase Auth já limita tentativas de login; Turnstile
  seria camada extra.
