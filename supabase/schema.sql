-- ============================================================================
-- JARDÍN SECRETO — Script SQL completo para Supabase (PostgreSQL + RLS)
-- Ejecutar en: Supabase Dashboard > SQL Editor > New Query
-- ============================================================================

-- Extensión para generación de UUIDs (generalmente ya habilitada en Supabase)
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tabla `plants`: Catálogo colaborativo de plantas aromáticas
-- ----------------------------------------------------------------------------
create table if not exists public.plants (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

comment on table public.plants is 'Catálogo colaborativo de especies de plantas aromáticas.';

-- ----------------------------------------------------------------------------
-- 2. Tabla `plant_locations`: Puntos geolocalizados en el mapa
-- ----------------------------------------------------------------------------
create table if not exists public.plant_locations (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid not null references public.plants (id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  status text not null check (status in ('Diva', 'Falta agua', 'Falta abono')),
  notes text default '',
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_by_email text default (auth.jwt() ->> 'email'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.plant_locations is 'Puntos geolocalizados por la comunidad para cada especie aromática.';

create index if not exists idx_plant_locations_plant_id on public.plant_locations (plant_id);
create index if not exists idx_plant_locations_status on public.plant_locations (status);
create index if not exists idx_plant_locations_created_at on public.plant_locations (created_at desc);

-- Trigger para mantener updated_at actualizado al cambiar el estado de la planta
create or replace function public.handle_plant_location_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_plant_locations_updated_at on public.plant_locations;
create trigger trg_plant_locations_updated_at
  before update on public.plant_locations
  for each row
  execute function public.handle_plant_location_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS): Solo usuarios autenticados
-- ----------------------------------------------------------------------------
alter table public.plants enable row level security;
alter table public.plant_locations enable row level security;

-- Políticas para `plants`
drop policy if exists "Authenticated users can read plants" on public.plants;
create policy "Authenticated users can read plants"
  on public.plants
  for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can insert plants" on public.plants;
create policy "Authenticated users can insert plants"
  on public.plants
  for insert
  with check (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can update plants" on public.plants;
create policy "Authenticated users can update plants"
  on public.plants
  for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Políticas para `plant_locations`
drop policy if exists "Authenticated users can read plant locations" on public.plant_locations;
create policy "Authenticated users can read plant locations"
  on public.plant_locations
  for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can insert plant locations" on public.plant_locations;
create policy "Authenticated users can insert plant locations"
  on public.plant_locations
  for insert
  with check (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can update plant locations" on public.plant_locations;
create policy "Authenticated users can update plant locations"
  on public.plant_locations
  for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 4. Seed Data: Catálogo inicial precargado de plantas aromáticas
-- ----------------------------------------------------------------------------
insert into public.plants (name, description)
values
  ('Ruda', 'Aromática resistente de hojas verde azuladas y aroma intenso; tradicionalmente usada en huertos protectores, infusiones suaves y repelente natural.'),
  ('Romero', 'Arbusto mediterráneo leñoso y muy aromático; ideal para cocina, aceites esenciales, tónicos capilares y atraer polinizadores.'),
  ('Sábila', 'Suculenta medicinal (Aloe vera) rica en gel calmante; excelente para quemaduras leves, hidratación de la piel y cuidado natural.'),
  ('Perejil', 'Hierba fresca imprescindible en la cocina cotidiana; rica en antioxidantes, vitamina C y fácil de cultivar en jardines urbanos.'),
  ('Orégano', 'Planta rastrera de aroma cálido y especiado; muy apreciada en gastronomía, infusiones digestivas y bordes soleados.'),
  ('Cidrón', 'Arbusto aromático de intenso perfume cítrico (hierba luisa); clásico en aguas aromáticas relajantes y digestivas.'),
  ('Yerbabuena', 'Menta fresca de rápido crecimiento y aroma dulce mentolado; perfecta para infusiones, remedios estomacales y bebidas frescas.')
on conflict (name) do nothing;

-- ----------------------------------------------------------------------------
-- 5. Supabase Realtime (Actualización en tiempo real del contador y mapa)
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'plants'
  ) then
    alter publication supabase_realtime add table public.plants;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'plant_locations'
  ) then
    alter publication supabase_realtime add table public.plant_locations;
  end if;
end
$$;
