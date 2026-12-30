-- Esquema inicial do MinhaSaúde. Espelha src/dominio/tipos.ts.
-- Só cria objetos: não há DROP, TRUNCATE, DELETE nem ALTER em coluna existente.

create table public.medicoes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo        text not null check (tipo in ('glicemia_jejum', 'hba1c', 'glicemia_pos', 'peso')),
  -- Horário local, sem fuso, como o app grava hoje.
  data_hora   timestamp not null,
  valor       numeric(6, 2) not null,
  unidade     text not null,
  origem      text not null default 'manual' check (origem in ('manual', 'importado')),
  observacao  text,
  laboratorio text,
  exemplo     boolean not null default false,
  criado_em   timestamptz not null default now(),
  constraint medicoes_valor_e_unidade check (
    case tipo
      when 'glicemia_jejum' then unidade = 'mg/dL' and valor between 20 and 1000
      when 'glicemia_pos'   then unidade = 'mg/dL' and valor between 20 and 1000
      when 'hba1c'          then unidade = '%'     and valor between 3 and 20
      when 'peso'           then unidade = 'kg'    and valor between 20 and 400
    end
  )
);

create index medicoes_usuario_data_idx on public.medicoes (user_id, data_hora desc);

create table public.perfil (
  user_id                uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  altura_cm              numeric(5, 1) check (altura_cm > 0),
  peso_alvo              numeric(5, 1) check (peso_alvo > 0),
  faixas                 jsonb not null default '{}'::jsonb check (jsonb_typeof(faixas) = 'object'),
  ultimo_backup          timestamptz,
  meta_na_faixa          smallint check (meta_na_faixa between 0 and 100),
  meta_registros_semana  smallint check (meta_registros_semana >= 0),
  faixas_de_exemplo      boolean not null default false
);

-- Segurança: cada pessoa só enxerga e altera os próprios dados.
alter table public.medicoes enable row level security;
alter table public.perfil enable row level security;

revoke all on public.medicoes, public.perfil from anon, authenticated;
grant select, insert, update, delete on public.medicoes, public.perfil to authenticated;

create policy medicoes_do_usuario on public.medicoes
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy perfil_do_usuario on public.perfil
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
