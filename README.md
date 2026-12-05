# First Connection – site + painel (React + Vite + Cloudflare)

    npm install
    npm run dev       # só o site (usa o conteúdo de src/data/site.js como reserva)
    npm run cf:dev    # site + API + painel em /admin (precisa de .dev.vars)

## Como funciona
- **Painel:** `/admin` (login). Gere **Produtos**, **Novidades** (com imagem opcional) e os vídeos de **Serviços**, **Sobre** e **Formação** (MP4 até 10 MB, imagem de pré-visualização e link alternativo do YouTube).
- **Categorias:** crie, edite e remova categorias no CMS. A remoção é bloqueada enquanto existirem produtos associados.
- **Produtos:** cards estilo Facebook. No site mostram só preço e nome; ao tocar abre modelo (opcional), descrição e botão de WhatsApp.
- **Vídeos:** MP4 e imagens de pré-visualização enviados pelo painel ficam no Cloudflare KV; os links do YouTube são mantidos como alternativa. A reprodução pública usa URLs próprias do site.
- **Carregamento:** o logótipo tem uma animação CSS; `loadingAnimationSpeed` em `src/data/site.js` controla a velocidade (1 = normal, 2 = duas vezes mais rápida, 0.5 = metade).
- **Scroll reveal:** secções e cartões aparecem suavemente ao entrar no ecrã durante a rolagem; a animação respeita a preferência de movimento reduzido do dispositivo.
- **Dados:** Cloudflare D1 (`schema.sql`, `seed.sql`). **Imagens dos produtos:** Cloudflare KV (`MEDIA`), reduzidas no navegador antes do envio.
- **Login:** segredos `ADMIN_USER`, `ADMIN_PASSWORD` e `SESSION_SECRET` (não ficam no código).

## Configuração (uma vez, no Cloudflare, sem cartão)
1. `npx wrangler login`
2. `npx wrangler d1 create first-conection` → copie o `database_id` para `wrangler.toml`
3. `npx wrangler kv namespace create MEDIA` → copie o `id` para `wrangler.toml`
4. `npx wrangler d1 execute first-conection --remote --file=schema.sql`
5. `npx wrangler d1 execute first-conection --remote --file=seed.sql` (importa os produtos e novidades atuais)
6. No painel do Cloudflare (Pages → projeto → Settings → Variables and Secrets) crie os segredos
   `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET` (texto aleatório com +32 caracteres).
7. Em Settings → Bindings, ligue o D1 como `DB` e o KV como `MEDIA` (se não vierem do `wrangler.toml`).
8. `npm run cf:deploy`

Para adicionar o CMS de categorias a uma base D1 já existente, execute novamente `schema.sql` no D1 remoto antes de publicar. A operação cria a tabela e as quatro categorias atuais sem duplicar nem apagar produtos.

Para permitir imagens nas novidades numa base já existente, execute uma vez `npx wrangler d1 execute first-conection --remote --file=migrations/0001_novidades_imagem.sql` antes de publicar.

O login bloqueia após três tentativas incorretas: 30 segundos na primeira vez, duplicando a cada novo ciclo de falhas, até 24 horas. O bloqueio é partilhado entre dispositivos e reinicia após um login correto. Para ativar numa base existente, execute uma vez `npx wrangler d1 execute first-conection --remote --file=migrations/0002_admin_login_lockout.sql`.

Para testar localmente: copie `.dev.vars.example` para `.dev.vars` e rode `npm run cf:dev`
(na primeira vez: `npx wrangler d1 execute first-conection --local --file=schema.sql` e o mesmo com `seed.sql`).
