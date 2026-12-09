# Dropmai Frontend

Next.js (App Router) — UI pt-BR do Dropmai. Consome o **Dropmai_Backend** via `NEXT_PUBLIC_API_URL`.

## Rodar

```bash
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

Abra `http://localhost:3000`. Suba o backend na porta 4000 antes.

Auth: e-mail/senha e Google via Backend. A resposta inclui `session` (`dm1…`); o frontend espelha em `dropmai_session` no host da UI para o SSR encaminhar ao API. Google redireciona para `/auth/callback#session=…`.

Com Backend em `DROPMAI_USE_MOCK=false` + Postgres, User/Account/StoreMember são persistidos.

## Rotas

| Rota | Função |
|---|---|
| `/` | Landing |
| `/entrar` | Login (`POST /api/v1/auth/login`) |
| `/cadastro` | Cadastro (`POST /api/v1/auth/register`) |
| `/auth/callback` | Bridge da sessão Google |
| `/painel` | Lista lojas |
| `/painel/lojas/nova` | Criar loja |
| `/painel/lojas/[id]/produtos` | Catálogo + sync Xnamai |
| `/loja/[slug]` | Vitrine pública |

Middleware reescreve `*.dropmai.com.br` / `*.localhost` → `/loja/{slug}`. Domínio customizado → `/loja/_domain` + lookup no backend.

Em `/painel/configuracoes`, o lojista conecta um domínio existente, recebe o TXT
de propriedade e verifica o DNS. Depois da confirmação, o backend registra o
endereço no projeto Vercel e informa os registros específicos de apontamento.
A vitrine é exibida apenas para domínios com status VERIFIED. Raiz e www devem
ser cadastrados individualmente. O DNS na GoDaddy continua sendo alterado pelo
proprietário. O backend precisa de VERCEL_TOKEN, VERCEL_PROJECT_ID e, se houver
equipe, VERCEL_TEAM_ID; essas credenciais nunca devem estar no frontend.

## Arquitetura

```
Browser → Dropmai_Frontend (:3000)
              ↓ NEXT_PUBLIC_API_URL
         Dropmai_Backend (:4000) → Prisma/Postgres + sync Xnamai
```
