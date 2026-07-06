# Shape Tracker 💪

App web multiusuário para acompanhar **peso/bioimpedância, treinos e dieta**, com o mesmo design system do monthly-budget (Next.js 16 + Tailwind 4 + shadcn/ui + Supabase + Recharts).

Cada pessoa cria sua conta, monta **seu próprio plano** de treino e dieta (editável a qualquer momento) e acompanha a evolução em gráficos.

## Setup (primeira vez)

### 1. Criar o projeto no Supabase
1. Acesse https://app.supabase.com → **New project**
2. Depois de criado: **SQL Editor** → cole e rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql)
3. Em **Settings → API**, copie a `Project URL` e a `anon public key`

### 2. Configurar o ambiente
```bash
cp .env.example .env.local
```
Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### 3. Rodar
```bash
npm install
npm run dev
```
Abra http://localhost:3000 — crie sua conta e, na aba **Meu Plano**, clique em **"Usar plano modelo"** para começar com o plano ABCDEF + 7 refeições (edite depois como quiser).

> Dica: em **Authentication → Providers → Email** no Supabase, você pode desativar "Confirm email" para não exigir confirmação por e-mail dos usuários.

## Estrutura

- `src/app/(auth)` — login, cadastro, recuperação de senha (Supabase Auth)
- `src/app/(app)` — páginas autenticadas: dashboard, treinos, dieta, medidas, plano, ajustes
- `src/components/organisms/*` — views de cada página
- `src/components/ui` — componentes shadcn/ui (mesmo design system do monthly-budget)
- `supabase/schema.sql` — tabelas + RLS (cada usuário só acessa os próprios dados)

## Deploy (Vercel)

1. Suba o projeto para o GitHub
2. Importe na https://vercel.com → framework Next.js detectado automaticamente
3. Adicione as variáveis de ambiente (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` = URL do deploy)
4. No Supabase, em **Authentication → URL Configuration**, defina o Site URL como a URL da Vercel

Compartilhe o link — cada pessoa cria a própria conta no celular.
