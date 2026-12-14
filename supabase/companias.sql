-- ============================================================
-- Acceso por compañía (2026-12-14)
-- TCO = Palmas de Tumaco (72) · OTE = Palmar del Oriente (71) · STX = Sanitex (70)
-- Ejecutar una vez en Supabase → SQL Editor.
-- ============================================================

-- 1. Columna con las compañías de cada colaborador. Los usuarios actuales quedan solo con TCO.
alter table public.colaboradores add column if not exists companias text[] not null default '{TCO}';
alter table public.colaboradores drop constraint if exists colaboradores_companias_chk;
alter table public.colaboradores add constraint colaboradores_companias_chk check (companias <@ array['TCO','OTE','STX']::text[] and cardinality(companias) > 0);
update public.colaboradores set companias = '{TCO}';

-- 2. El súper administrador ve las tres compañías.
update public.colaboradores set companias = '{TCO,OTE,STX}' where rol = 'SUPER ADMINISTRADOR';

-- 3. Nuevos colaboradores de Palmar del Oriente y Sanitex (correo en minúsculas).
insert into public.colaboradores (email, nombre, rol, companias, activo) values
  ('kfvargas@palmarote.com.co',  null, 'ANALISTAS DE DATOS', '{OTE,STX}', true),
  ('peescobar@palmarote.com.co', null, 'ANALISTAS DE DATOS', '{OTE,STX}', true)
on conflict (email) do update set companias = excluded.companias, activo = true;

-- 4. Revisión
select email, rol, companias, activo from public.colaboradores order by email;
