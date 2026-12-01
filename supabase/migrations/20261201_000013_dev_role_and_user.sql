-- Stage 1.13: Add DEV role support to is_admin_user(), restrict DEV assignment to owner developer, and seed developer whitelist user

create or replace function public.is_admin_user()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.usuarios u
    where lower(u.email) = lower(auth.jwt() ->> 'email')
      and u.activo = true
      and upper(u.rol) in ('APOSTOL', 'SUPERADMIN', 'DEV')
  );
$$;

drop policy if exists "auth_usuarios_insert_admin" on public.usuarios;
create policy "auth_usuarios_insert_admin"
on public.usuarios
for insert
to authenticated
with check (
  public.is_admin_user()
  and (
    upper(rol) <> 'DEV'
    or lower(auth.jwt() ->> 'email') = 'ale.97.28@gmail.com'
  )
);

drop policy if exists "auth_usuarios_update_admin" on public.usuarios;
create policy "auth_usuarios_update_admin"
on public.usuarios
for update
to authenticated
using (
  public.is_admin_user()
  and (
    upper(rol) <> 'DEV'
    or lower(auth.jwt() ->> 'email') = 'ale.97.28@gmail.com'
  )
)
with check (
  public.is_admin_user()
  and (
    upper(rol) <> 'DEV'
    or lower(auth.jwt() ->> 'email') = 'ale.97.28@gmail.com'
  )
);

insert into public.usuarios (nombre, email, rol, activo)
values ('Gaston Bravo', 'ale.97.28@gmail.com', 'DEV', true)
on conflict (email) do update
set nombre = excluded.nombre,
    rol = excluded.rol,
    activo = true;
