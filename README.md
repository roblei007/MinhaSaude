# MinhaSaúde

Aplicativo pessoal (PWA) para acompanhar glicemia, HbA1c e peso em uma linha do tempo, pensado para uso no celular.

Os dados ficam somente no navegador (IndexedDB). O app permite exportar e restaurar um backup em JSON.

## Tecnologias

React, TypeScript, Vite, Dexie, Recharts e vite-plugin-pwa.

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

A pasta `supabase/migrations/` contém o esquema, com Row Level Security, para uma futura sincronização. O app ainda não se conecta ao Supabase.

## Aviso

Não é um dispositivo médico e não faz diagnóstico nem recomendação.
