# MinhaSaúde

Aplicativo pessoal (PWA) para acompanhar glicemia, HbA1c e peso em uma linha do tempo, pensado para uso no celular.

Cada pessoa entra com e-mail e senha (Supabase Auth) e vê apenas os próprios dados, guardados no Supabase. O app permite exportar e restaurar um backup em JSON. É preciso internet para carregar e salvar.

## Tecnologias

React, TypeScript, Vite, Supabase, Recharts e vite-plugin-pwa. O Dexie só lê os registros antigos do navegador.

## Como rodar

```bash
npm install
npm run dev
```

## Testes e build

```bash
npm test
npm run build
```

## Banco de dados

A pasta `supabase/migrations/` contém o esquema, com Row Level Security.

Configuração:

1. Copie `.env.example` para `.env` e preencha a URL e a chave publishable do projeto.
2. No painel do Supabase, em Authentication > URL Configuration, cadastre o endereço do app em Site URL e Redirect URLs (em desenvolvimento, `http://localhost:5173/`). Os links de confirmação e de troca de senha dependem disso.

## Aviso

Não é um dispositivo médico e não faz diagnóstico nem recomendação.
