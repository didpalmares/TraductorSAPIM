-- Histórico por usuario: cada colaborador ve solo lo que él creó.
-- El SUPER ADMINISTRADOR ve el de todos. Catálogos (personal, artículos) siguen compartidos.

create or replace function public.es_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.colaboradores
    where lower(email) = lower(auth.jwt() ->> 'email') and activo and rol = 'SUPER ADMINISTRADOR'
  );
$$;
revoke all on function public.es_super_admin() from public, anon;
grant execute on function public.es_super_admin() to authenticated;

-- Corridas (descargas TXSTA/TXTA/PLQU)
drop policy if exists co_lee on public.corridas;
drop policy if exists co_crea on public.corridas;
create policy co_lee  on public.corridas for select to authenticated
  using (public.es_colaborador() and (creado_por = auth.uid() or public.es_super_admin()));
create policy co_crea on public.corridas for insert to authenticated
  with check (public.es_colaborador() and creado_por = auth.uid());

-- Registros web de otros destajos (pendientes y cargados)
drop policy if exists od_lee on public.otros_destajos;
drop policy if exists od_crea on public.otros_destajos;
drop policy if exists od_edita on public.otros_destajos;
create policy od_lee   on public.otros_destajos for select to authenticated
  using (public.es_colaborador() and (creado_por = auth.uid() or public.es_super_admin()));
create policy od_crea  on public.otros_destajos for insert to authenticated
  with check (public.es_colaborador() and creado_por = auth.uid());
create policy od_edita on public.otros_destajos for update to authenticated
  using (public.es_colaborador() and (creado_por = auth.uid() or public.es_super_admin()))
  with check (public.es_colaborador() and (creado_por = auth.uid() or public.es_super_admin()));

-- Historial de cambios: los propios, los de registros propios, o todo si es super admin
drop policy if exists hi_lee on public.historial;
create policy hi_lee on public.historial for select to authenticated
  using (public.es_colaborador() and (
    usuario = auth.uid() or public.es_super_admin()
    or exists (select 1 from public.otros_destajos o where o.id = historial.registro_id and o.creado_por = auth.uid())
    or exists (select 1 from public.corridas c where c.id = historial.registro_id and c.creado_por = auth.uid())
  ));

-- Archivos de entrada (bucket privado "cargues")
drop policy if exists cargues_lee on storage.objects;
drop policy if exists cargues_sube on storage.objects;
create policy cargues_lee  on storage.objects for select to authenticated
  using (bucket_id = 'cargues' and public.es_colaborador() and (owner = auth.uid() or public.es_super_admin()));
create policy cargues_sube on storage.objects for insert to authenticated
  with check (bucket_id = 'cargues' and public.es_colaborador());

-- Revisión: cuántas corridas y registros hay por usuario
select 'corridas' as tabla, coalesce(creado_email, '(sin correo)') as usuario, count(*) from public.corridas group by 2
union all
select 'otros_destajos', coalesce(creado_email, '(sin correo)'), count(*) from public.otros_destajos group by 2
order by 1, 2;
