-- =====================================================================
--  COMBAT FIGHT — Esquema de base de datos (Supabase / PostgreSQL)
--  Ejecuta TODO este archivo en: Supabase > SQL Editor > New query > Run
-- =====================================================================

-- ---------- 1. PERFILES Y ROLES ----------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  nombre      text,
  rol         text not null default 'usuario' check (rol in ('admin', 'usuario')),
  created_at  timestamptz not null default now()
);

-- Crea el perfil automáticamente cuando alguien se registra (rol: usuario)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nombre)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ¿El usuario actual es administrador?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin');
$$;

-- ---------- 2. PELEADORES ----------------------------------------------
create table if not exists public.peleadores (
  id                  uuid primary key default gen_random_uuid(),
  nombre              text not null,
  apodo               text,
  division            text not null,
  pais                text,
  ciudad              text,
  fecha_nacimiento    date,
  altura_cm           numeric(5,1),
  peso_kg             numeric(5,1),
  alcance_cm          numeric(5,1),
  postura             text,             -- Ortodoxo / Zurdo / Switch
  gimnasio            text,
  victorias           int not null default 0,
  derrotas            int not null default 0,
  empates             int not null default 0,
  victorias_ko        int not null default 0,
  victorias_sumision  int not null default 0,
  victorias_decision  int not null default 0,
  es_campeon          boolean not null default false,
  ranking             int check (ranking between 1 and 15),
  estado              text not null default 'activo' check (estado in ('activo', 'inactivo', 'retirado')),
  foto_url            text,
  instagram           text,
  twitter             text,
  facebook            text,
  biografia           text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists peleadores_division_idx on public.peleadores (division);

-- ---------- 3. EVENTOS --------------------------------------------------
create table if not exists public.eventos (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null,
  fecha        timestamptz not null,
  lugar        text,
  ciudad       text,
  descripcion  text,
  poster_url   text,
  estado       text not null default 'programado' check (estado in ('programado', 'finalizado', 'cancelado')),
  created_at   timestamptz not null default now()
);
create index if not exists eventos_fecha_idx on public.eventos (fecha);

-- ---------- 4. PELEAS (cartelera de cada evento) ------------------------
create table if not exists public.peleas (
  id                 uuid primary key default gen_random_uuid(),
  evento_id          uuid not null references public.eventos(id) on delete cascade,
  peleador_rojo_id   uuid not null references public.peleadores(id) on delete cascade,
  peleador_azul_id   uuid not null references public.peleadores(id) on delete cascade,
  division           text not null,
  rounds             int not null default 3 check (rounds in (3, 5)),
  cartelera          text not null default 'estelar' check (cartelera in ('estelar', 'preliminar')),
  es_titular         boolean not null default false,   -- pelea por el título
  orden              int not null default 1,           -- 1 = pelea principal
  ganador_id         uuid references public.peleadores(id) on delete set null,
  resultado          text check (resultado in ('victoria', 'empate', 'sin_resultado')),
  metodo             text,                              -- KO/TKO, Sumisión, Decisión unánime...
  round_final        int,
  tiempo_final       text,                              -- ej. 4:32
  created_at         timestamptz not null default now(),
  check (peleador_rojo_id <> peleador_azul_id)
);
create index if not exists peleas_evento_idx on public.peleas (evento_id);
create index if not exists peleas_rojo_idx on public.peleas (peleador_rojo_id);
create index if not exists peleas_azul_idx on public.peleas (peleador_azul_id);

-- ---------- 5. SEGURIDAD (RLS) ------------------------------------------
alter table public.profiles   enable row level security;
alter table public.peleadores enable row level security;
alter table public.eventos    enable row level security;
alter table public.peleas     enable row level security;

-- Perfiles: cada quien ve el suyo; el admin ve y edita todos
drop policy if exists "perfil propio" on public.profiles;
create policy "perfil propio" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "admin edita perfiles" on public.profiles;
create policy "admin edita perfiles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

-- Peleadores, eventos y peleas: todos pueden VER, solo el admin puede crear/editar/borrar
do $$
declare t text;
begin
  foreach t in array array['peleadores', 'eventos', 'peleas'] loop
    execute format('drop policy if exists "lectura publica" on public.%I', t);
    execute format('create policy "lectura publica" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin inserta" on public.%I', t);
    execute format('create policy "admin inserta" on public.%I for insert with check (public.is_admin())', t);
    execute format('drop policy if exists "admin actualiza" on public.%I', t);
    execute format('create policy "admin actualiza" on public.%I for update using (public.is_admin()) with check (public.is_admin())', t);
    execute format('drop policy if exists "admin elimina" on public.%I', t);
    execute format('create policy "admin elimina" on public.%I for delete using (public.is_admin())', t);
  end loop;
end $$;

-- ---------- 6. ALMACENAMIENTO DE IMÁGENES -------------------------------
insert into storage.buckets (id, name, public)
values ('imagenes', 'imagenes', true)
on conflict (id) do nothing;

drop policy if exists "imagenes lectura publica" on storage.objects;
create policy "imagenes lectura publica" on storage.objects for select using (bucket_id = 'imagenes');
drop policy if exists "imagenes admin sube" on storage.objects;
create policy "imagenes admin sube" on storage.objects for insert with check (bucket_id = 'imagenes' and public.is_admin());
drop policy if exists "imagenes admin actualiza" on storage.objects;
create policy "imagenes admin actualiza" on storage.objects for update using (bucket_id = 'imagenes' and public.is_admin());
drop policy if exists "imagenes admin borra" on storage.objects;
create policy "imagenes admin borra" on storage.objects for delete using (bucket_id = 'imagenes' and public.is_admin());

-- ---------- 7. PERMISOS PARA LA PÁGINA ---------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.peleadores, public.eventos, public.peleas to anon, authenticated;
grant insert, update, delete on public.peleadores, public.eventos, public.peleas to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Después de este archivo ejecuta también: supabase/migracion-2-fans.sql

-- =====================================================================
--  CONVERTIR TU CUENTA EN ADMINISTRADOR
--  1) Regístrate en la app con tu correo.
--  2) Ejecuta esta línea cambiando el correo:
--
--  update public.profiles set rol = 'admin' where email = 'tucorreo@gmail.com';
-- =====================================================================
