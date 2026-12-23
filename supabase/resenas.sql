begin;

create schema if not exists dlclean_private;
revoke all on schema dlclean_private from public, anon, authenticated;

create table if not exists dlclean_private.moderadores_resenas (
    user_id uuid primary key references auth.users(id) on delete cascade
);
alter table dlclean_private.moderadores_resenas enable row level security;

create table if not exists public.resenas_dlclean (
    id uuid primary key default gen_random_uuid(),
    nombre text not null check (char_length(nombre) between 2 and 60),
    calificacion smallint not null check (calificacion between 1 and 5),
    comentario text not null check (char_length(comentario) between 10 and 650),
    estado text not null default 'pendiente' check (estado in ('pendiente', 'publicada')),
    created_at timestamptz not null default now()
);

create index if not exists resenas_dlclean_fecha_idx on public.resenas_dlclean (created_at desc);
alter table public.resenas_dlclean enable row level security;
revoke all on public.resenas_dlclean from public, anon, authenticated;
grant select on public.resenas_dlclean to anon, authenticated;
grant update (estado), delete on public.resenas_dlclean to authenticated;

create or replace function public.puede_moderar_resenas_dlclean()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1 from dlclean_private.moderadores_resenas
        where user_id = (select auth.uid())
    );
$$;

revoke all on function public.puede_moderar_resenas_dlclean() from public, anon, authenticated;
grant execute on function public.puede_moderar_resenas_dlclean() to authenticated;

drop policy if exists resenas_dlclean_publicadas on public.resenas_dlclean;
create policy resenas_dlclean_publicadas on public.resenas_dlclean
    for select to anon, authenticated using (estado = 'publicada');

drop policy if exists resenas_dlclean_lectura_moderador on public.resenas_dlclean;
create policy resenas_dlclean_lectura_moderador on public.resenas_dlclean
    for select to authenticated using ((select public.puede_moderar_resenas_dlclean()));

drop policy if exists resenas_dlclean_actualizar_moderador on public.resenas_dlclean;
create policy resenas_dlclean_actualizar_moderador on public.resenas_dlclean
    for update to authenticated
    using ((select public.puede_moderar_resenas_dlclean()))
    with check ((select public.puede_moderar_resenas_dlclean()));

drop policy if exists resenas_dlclean_borrar_moderador on public.resenas_dlclean;
create policy resenas_dlclean_borrar_moderador on public.resenas_dlclean
    for delete to authenticated using ((select public.puede_moderar_resenas_dlclean()));

create or replace function public.enviar_resena_dlclean(
    p_nombre text,
    p_calificacion integer,
    p_comentario text,
    p_sitio text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    nombre_limpio text := regexp_replace(p_nombre, '^\s+|\s+$', '', 'g');
    comentario_limpio text := regexp_replace(p_comentario, '^\s+|\s+$', '', 'g');
begin
    if coalesce(p_sitio, '') <> ''
        or nombre_limpio is null or char_length(nombre_limpio) not between 2 and 60
        or p_calificacion is null or p_calificacion not between 1 and 5
        or comentario_limpio is null or char_length(comentario_limpio) not between 10 and 650 then
        raise exception 'Reseña inválida' using errcode = '22023';
    end if;

    perform pg_advisory_xact_lock(602244108);

    if exists (
        select 1 from public.resenas_dlclean
        where created_at > now() - interval '15 minutes'
            and lower(nombre) = lower(nombre_limpio)
            and calificacion = p_calificacion
            and comentario = comentario_limpio
    ) then
        return;
    end if;

    if (select count(*) from public.resenas_dlclean where created_at > now() - interval '1 minute') >= 20 then
        raise exception 'Demasiadas reseñas recientes' using errcode = 'P0001';
    end if;

    insert into public.resenas_dlclean (nombre, calificacion, comentario)
    values (nombre_limpio, p_calificacion, comentario_limpio);
end;
$$;

revoke all on function public.enviar_resena_dlclean(text, integer, text, text) from public, anon, authenticated;
grant execute on function public.enviar_resena_dlclean(text, integer, text, text) to anon, authenticated;

commit;
