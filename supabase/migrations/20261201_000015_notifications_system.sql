-- Stage 1.15: Notifications inbox & per-user notification preferences

create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references public.usuarios(id) on delete cascade,
  target_role text null,
  target_cell text null,
  tipo text not null,
  titulo text not null,
  mensaje text not null,
  link text null,
  leida boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid null,
  created_at timestamptz not null default now()
);

create index if not exists idx_notificaciones_user_id on public.notificaciones(user_id, created_at desc);
create index if not exists idx_notificaciones_leida on public.notificaciones(user_id, leida);

create table if not exists public.notificacion_preferencias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.usuarios(id) on delete cascade,
  tipo text not null,
  in_app boolean not null default true,
  push boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (user_id, tipo)
);

create index if not exists idx_notificacion_preferencias_user_id on public.notificacion_preferencias(user_id);

grant select, insert, update, delete on table public.notificaciones to authenticated;
grant select, insert, update, delete on table public.notificacion_preferencias to authenticated;

alter table public.notificaciones enable row level security;
alter table public.notificacion_preferencias enable row level security;

create policy "notif_select_own_or_global"
on public.notificaciones
for select
to authenticated
using (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.has_global_visibility()
);

create policy "notif_insert_authenticated"
on public.notificaciones
for insert
to authenticated
with check (true);

create policy "notif_update_own_or_global"
on public.notificaciones
for update
to authenticated
using (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.has_global_visibility()
)
with check (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.has_global_visibility()
);

create policy "notif_pref_select_own_or_admin"
on public.notificacion_preferencias
for select
to authenticated
using (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.is_admin_user()
);

create policy "notif_pref_insert_own_or_admin"
on public.notificacion_preferencias
for insert
to authenticated
with check (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.is_admin_user()
);

create policy "notif_pref_update_own_or_admin"
on public.notificacion_preferencias
for update
to authenticated
using (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.is_admin_user()
)
with check (
  user_id in (
    select u.id from public.usuarios u where lower(u.email) = lower(auth.jwt() ->> 'email')
  )
  or public.is_admin_user()
);
