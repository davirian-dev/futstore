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

## Roteiro exato da publicação (reforço 24/12/2026, lote matriz cruzada)

Estado conferido em 24/12/2026 antes deste roteiro: GET anônimo na coleção
ainda retornava **200 com 0 documentos** e GET de documento inexistente
retornava 404 (leitura liberada, documento não existe) — ou seja, a regra
deny-all do repo (`bc71a72`) **ainda não estava publicada**. Sem login do
Davi no Firebase Console não há como publicar daqui: não existe credencial
Firebase na VM nem conector Firebase, e senha/token nunca vai pelo chat.

Na ordem, logado como Davi (ou agente de browser com a sessão dele):

1. Abrir `console.firebase.google.com` → projeto **`davirianapps`** →
   **Firestore Database** → aba **Rules**. Conferir o nome do projeto no
   topo antes de qualquer edição (projeto compartilhado com outros apps).
2. **Backup antes de mexer**: selecionar todo o texto atual das regras,
   copiar e guardar fora do console (arquivo local do Davi). É o rollback
   se algo dos outros apps quebrar. Não colar esse texto em chat/print —
   pode conter regra de outro app.
3. Localizar dentro de `match /databases/{database}/documents { ... }`:
   - Se já existe `match /futstore_pedidos/...`: substituir **só esse bloco**
     pelo bloco deny-all abaixo.
   - Se não existe: colar o bloco deny-all dentro do `match` principal,
     sem apagar nenhum outro bloco.
   - **Curinga aberto** (`match /{document=**} { allow read, write: if true; }`
     ou parecido): o bloco deny-all sozinho **não fecha** a coleção, porque
     no Firestore vale a regra mais permissiva entre os matches. Nesse caso,
     parar e revisar quais coleções dos outros apps dependem do curinga
     antes de fechá-lo — fechar no escuro pode derrubar outro app. O
     fechamento correto é trocar o curinga por blocos por coleção, um a um.
4. Bloco a mesclar (idêntico ao `firestore.rules` do repo):

   ```
   match /futstore_pedidos/{pedidoId} {
     allow read, write: if false;
   }
   ```

5. Antes de publicar, usar o **Rules Playground** da própria aba: simular
   `get` e `list` em `/futstore_pedidos/qualquer-id` **sem autenticação** —
   tem que dar **negado**; simular uma coleção de outro app que já funcionava
   — tem que continuar como estava. Se o playground negar outro app, não
   publicar: revisar a mescla.
6. **Publish**. Aguardar ~1 minuto de propagação.
7. **Provar 403 sem expor dado** (só código HTTP, nunca o corpo):

   ```
   curl -s -o /dev/null -w "%{http_code}\n" "https://firestore.googleapis.com/v1/projects/davirianapps/databases/(default)/documents/futstore_pedidos?pageSize=1"
   curl -s -o /dev/null -w "%{http_code}\n" "https://firestore.googleapis.com/v1/projects/davirianapps/databases/(default)/documents/futstore_pedidos/INEXISTENTE"
   ```

   Esperado: **403 nos dois** (antes: 200 na listagem e 404 no documento).
   Se voltar 200, a mescla não pegou ou há curinga aberto — voltar ao
   passo 3, sem reabrir venda.
8. Conferir rapidamente que os outros apps do projeto seguem de pé (abrir
   um por um). Se algo quebrar, republicar o backup do passo 2 e revisar
   com calma — rollback é republicar o texto guardado.

## Cupons no JS público (24/12/2026)

- Os 3 cupons de sócio (10% de desconto) saíram em texto puro do `app.js`:
  agora só o hash SHA-256 de `FUTSTORE-CUPOM-V1:` + código fica no cliente,
  e a validação calcula o hash do digitado (`crypto.subtle`).
- **Os códigos antigos são tratados como vazados** (ficaram no JS ao vivo e
  no histórico do repo público): antes de reabrir a venda, **rotacionar os
  3 códigos** e atualizar os hashes. Hash esconde da leitura casual, não de
  força bruta offline em código curto/adivinhável — a correção definitiva é
  validar cupom no servidor (backend/Cloud Function) na reabertura.
- Os 6 cupons de canal (0%, só rastreio de origem) continuam legíveis por
  desenho: vão na URL `?ref=...` dos links de divulgação, não são segredo.
  Se um dia derem desconto, saem do JS igual aos de sócio.

## CSP (24/12/2026)

- `vercel.json` ganhou `Content-Security-Policy-Report-Only` (report-only
  primeiro, regra dos sites) cobrindo as origens reais da loja: Tailwind
  CDN, unpkg (lucide), jsdelivr (Chart.js), gstatic (Firebase), GTM/GA,
  Google Fonts, Firestore/Auth, QR do Pix e Unsplash. Também entrou
  `Permissions-Policy` fechando câmera/microfone/geolocalização/pagamento.
- Report-only **não bloqueia nada**: só registra violação no console do
  navegador. Próximo passo, depois de observar o console sem violação
  legítima: trocar o header para `Content-Security-Policy` (forçado).
  Resíduo conhecido: `script-src`/`style-src` ainda têm `'unsafe-inline'`
  (handlers `onclick` e estilos inline da página); tirar isso exige
  refatorar os handlers, lote separado.
