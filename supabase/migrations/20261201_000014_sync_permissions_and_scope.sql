-- Stage 1.14: Sync feature keys, add hermano_id & celulas_cubiertas to usuarios, and add hierarchical scope helpers

alter table public.usuarios
  add column if not exists hermano_id uuid null references public.hermanos(id) on delete set null,
  add column if not exists celulas_cubiertas text[] not null default '{}';

-- Migrate legacy school feature keys to unified 'escuelas'
insert into public.role_feature_permissions (role, feature, permission)
select role, 'escuelas', permission
from public.role_feature_permissions
where feature in ('escuela_eddi', 'escuela_edem')
on conflict (role, feature) do nothing;

delete from public.role_feature_permissions
where feature in ('escuela_eddi', 'escuela_edem', 'ministerio_adoracion', 'ministerio_multimedia', 'ministerio_misericordia', 'promociones');

insert into public.user_feature_permissions (user_id, feature, permission)
select user_id, 'escuelas', permission
from public.user_feature_permissions
where feature in ('escuela_eddi', 'escuela_edem')
on conflict (user_id, feature) do nothing;

delete from public.user_feature_permissions
where feature in ('escuela_eddi', 'escuela_edem', 'ministerio_adoracion', 'ministerio_multimedia', 'ministerio_misericordia', 'promociones');

-- Helper for hierarchical visibility in RLS
create or replace function public.has_global_visibility()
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
      and upper(u.rol) in ('DEV', 'SUPERADMIN', 'APOSTOL')
  );
$$;

revoke all on function public.has_global_visibility() from public;
grant execute on function public.has_global_visibility() to authenticated;
