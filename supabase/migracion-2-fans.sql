-- =====================================================================
--  COMBAT FIGHT — Migración 2: funciones para usuarios registrados
--  · Seguir peleadores   · Pronósticos   · Votar la pelea de la noche
--  Ejecuta TODO este archivo en: Supabase > SQL Editor > New query > Run
--  (Se puede ejecutar varias veces sin dañar nada)
-- =====================================================================

-- ---------- 0. Permisos de las tablas base (por si faltan) ------------
grant usage on schema public to anon, authenticated;
grant select on public.peleadores, public.eventos, public.peleas to anon, authenticated;
grant insert, update, delete on public.peleadores, public.eventos, public.peleas to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- 1. SEGUIR PELEADORES ----------------------------------------
create table if not exists public.seguidos (
  user_id      uuid not null references auth.users(id) on delete cascade,
  peleador_id  uuid not null references public.peleadores(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (user_id, peleador_id)
);
create index if not exists seguidos_peleador_idx on public.seguidos (peleador_id);

alter table public.seguidos enable row level security;
drop policy if exists "seguidos lectura" on public.seguidos;
create policy "seguidos lectura" on public.seguidos for select using (true);  -- para contar seguidores
drop policy if exists "seguidos propio inserta" on public.seguidos;
create policy "seguidos propio inserta" on public.seguidos for insert with check (user_id = auth.uid());
drop policy if exists "seguidos propio borra" on public.seguidos;
create policy "seguidos propio borra" on public.seguidos for delete using (user_id = auth.uid());

-- ---------- 2. PRONÓSTICOS ----------------------------------------------
create table if not exists public.pronosticos (
  user_id      uuid not null references auth.users(id) on delete cascade,
  pelea_id     uuid not null references public.peleas(id) on delete cascade,
  peleador_id  uuid not null references public.peleadores(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (user_id, pelea_id)
);
create index if not exists pronosticos_pelea_idx on public.pronosticos (pelea_id);

-- ¿Se puede pronosticar esta pelea? (evento programado, aún no empieza, sin resultado
--  y el peleador elegido está en la pelea)
create or replace function public.pronostico_abierto(p_pelea uuid, p_peleador uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.peleas p join public.eventos e on e.id = p.evento_id
    where p.id = p_pelea
      and p.resultado is null
      and e.estado = 'programado'
      and e.fecha > now()
      and p_peleador in (p.peleador_rojo_id, p.peleador_azul_id)
  );
$$;

alter table public.pronosticos enable row level security;
drop policy if exists "pronosticos lectura" on public.pronosticos;
create policy "pronosticos lectura" on public.pronosticos for select using (true);  -- para los porcentajes
drop policy if exists "pronosticos propio inserta" on public.pronosticos;
create policy "pronosticos propio inserta" on public.pronosticos for insert
  with check (user_id = auth.uid() and public.pronostico_abierto(pelea_id, peleador_id));
drop policy if exists "pronosticos propio actualiza" on public.pronosticos;
create policy "pronosticos propio actualiza" on public.pronosticos for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.pronostico_abierto(pelea_id, peleador_id));
drop policy if exists "pronosticos propio borra" on public.pronosticos;
create policy "pronosticos propio borra" on public.pronosticos for delete
  using (user_id = auth.uid() and public.pronostico_abierto(pelea_id, peleador_id));

-- Tabla de líderes (solo muestra el nombre, nunca el correo)
create or replace function public.tabla_pronosticos(limite int default 20)
returns table (user_id uuid, nombre text, aciertos bigint, total bigint)
language sql stable security definer set search_path = public as $$
  select pn.user_id,
         coalesce(pr.nombre, 'Fan'),
         count(*) filter (where pe.ganador_id = pn.peleador_id) as aciertos,
         count(*) as total
  from public.pronosticos pn
  join public.peleas pe on pe.id = pn.pelea_id
  left join public.profiles pr on pr.id = pn.user_id
  where pe.resultado = 'victoria'
  group by pn.user_id, pr.nombre
  order by aciertos desc, total asc, min(pn.created_at) asc
  limit limite;
$$;

-- ---------- 3. PELEA DE LA NOCHE ----------------------------------------
create table if not exists public.votos_noche (
  user_id     uuid not null references auth.users(id) on delete cascade,
  evento_id   uuid not null references public.eventos(id) on delete cascade,
  pelea_id    uuid not null references public.peleas(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, evento_id)
);
create index if not exists votos_noche_evento_idx on public.votos_noche (evento_id);

-- ¿Se puede votar? (el evento ya pasó o está finalizado, no cancelado, y la pelea es de ese evento)
create or replace function public.voto_abierto(p_evento uuid, p_pelea uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.peleas p join public.eventos e on e.id = p.evento_id
    where p.id = p_pelea and e.id = p_evento
      and e.estado <> 'cancelado'
      and (e.estado = 'finalizado' or e.fecha <= now())
  );
$$;

alter table public.votos_noche enable row level security;
drop policy if exists "votos lectura" on public.votos_noche;
create policy "votos lectura" on public.votos_noche for select using (true);
drop policy if exists "votos propio inserta" on public.votos_noche;
create policy "votos propio inserta" on public.votos_noche for insert
  with check (user_id = auth.uid() and public.voto_abierto(evento_id, pelea_id));
drop policy if exists "votos propio actualiza" on public.votos_noche;
create policy "votos propio actualiza" on public.votos_noche for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.voto_abierto(evento_id, pelea_id));

-- ---------- 4. Permisos de las tablas nuevas ----------------------------
grant select on public.seguidos, public.pronosticos, public.votos_noche to anon, authenticated;
grant insert, delete on public.seguidos to authenticated;
grant insert, update, delete on public.pronosticos to authenticated;
grant insert, update on public.votos_noche to authenticated;
grant execute on function public.pronostico_abierto(uuid, uuid) to authenticated;
grant execute on function public.voto_abierto(uuid, uuid) to authenticated;
grant execute on function public.tabla_pronosticos(int) to anon, authenticated;
