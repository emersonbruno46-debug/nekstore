# Guia Executável de Ativação do Banco & Autenticação — N & K Store

Este documento contém a sequência passo a passo completa e os comandos executáveis para ativar o banco de dados Supabase, autenticação e deploy de produção do projeto **N & K Store**.

---

## 1. Configuração de Variáveis de Ambiente

No ambiente local ou no painel da Vercel, defina as seguintes variáveis no arquivo `.env.local` (ou nas configurações da Vercel em *Settings > Environment Variables*):

```env
VITE_SUPABASE_URL=https://jiolfceqrpyhdnebpoav.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imppb2xmY2VxcnB5aGRuZWJwb2F2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1MDc5NDEsImV4cCI6MjA4OTA4Mzk0MX0.oClPt0zAA_CTZUYUeu5FQkqpnUORbL7WXzZwrVidkvo
```

---

## 2. Execução das Migrações no Supabase

1. Acesse o painel do seu projeto no Supabase: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. No menu lateral, clique em **SQL Editor**.
3. Abra o arquivo de migração versionado localizado no repositório em:
   `supabase/migrations/20260924000000_init_schema.sql`
4. Copie todo o conteúdo SQL e cole no **SQL Editor** do Supabase.
5. Clique em **Run** (ou pressione `Ctrl + Enter` / `Cmd + Enter`).
6. Verifique se a mensagem **"Success. No rows returned"** é exibida.

---

## 3. Criação de Usuário Administrador (Auth)

Para permitir que o atendente/gerente acesse as funcionalidades restritas do painel de administração via Supabase Auth:

1. No Supabase, navegue até **Authentication > Users**.
2. Clique em **Add User** -> **Create User**.
3. Insira o e-mail (ex: `admin@nekstore.com.br`) e defina uma senha forte.
4. Clique em **Create User**.
5. O usuário cadastrado receberá a role `authenticated` automaticamente, permitindo alterar produtos, configurações e estoque com proteção via RLS.

---

## 4. Sequência de Publicação na Vercel

### A. Deploy via CLI
Execute o comando no terminal do projeto:

```bash
npx vercel --prod
```

### B. Confirmação do SPA Fallback & Headers
A aplicação utiliza o arquivo `vercel.json` na raiz do projeto para direcionar todas as rotas diretamente ao `index.html`, garantindo recarregamento limpo de rotas como `/feminino`, `/produto/:slug`, `/checkout` e `/admin`.

---

## 5. Procedimento de Reversão (Rollback)

Caso necessite reverter para a versão em memória/demonstração sem banco remoto:

1. Remova ou comente as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
2. A aplicação automaticamente atuará no modo demonstrativo utilizando os dados pré-carregados no `localStorage` com tratamento gracioso de erros.
