-- Esquema de Teselia (versión de porfolio). PostgreSQL 15+ / Supabase.
-- Es un subconjunto simplificado y anonimizado del modelo original: carteras de origen,
-- activos, equipo comercial, clientes inversores con sus preferencias e interacciones.

create extension if not exists pgcrypto;

-- tipos ---------------------------------------------------------------------------------
do $$ begin
	create type categoria_activo as enum ('REO', 'NPL', 'CDR', 'SUBASTA');
	create type tipo_inmueble as enum ('vivienda', 'local', 'nave', 'oficina', 'suelo', 'garaje');
	create type disponibilidad_activo as enum ('disponible', 'reservado', 'vendido', 'pendiente_confirmar');
	create type ocupacion_activo as enum ('libre', 'ocupado', 'alquilado', 'desconocida');
	create type estado_cliente as enum ('nuevo', 'en_conversacion', 'cualificado', 'en_seguimiento', 'oferta',
		'contrato_enviado', 'reservado_arras', 'escritura', 'vendido', 'caido');
	create type tipo_interaccion as enum ('llamada', 'correo', 'whatsapp', 'visita', 'nota');
exception when duplicate_object then null; end $$;

-- carteras de origen de los activos (entidades que los venden a través de la plataforma) ---
create table if not exists carteras (
	id text primary key default gen_random_uuid()::text,
	nombre text not null unique,
	-- margen comercial sobre el precio de la cartera (0.08 = 8 %)
	margen numeric(5,4) not null default 0.08 check (margen >= 0 and margen < 1),
	creado_en timestamptz not null default now()
);

create table if not exists gestores (
	id text primary key default gen_random_uuid()::text,
	nombre text not null,
	iniciales text not null,
	-- enlace opcional con auth.users cuando se activa el login
	usuario_id uuid unique,
	activo boolean not null default true
);

create table if not exists activos (
	id text primary key default gen_random_uuid()::text,
	referencia text not null unique,
	titulo text not null,
	-- null = sin clasificar: nunca se rellena con un valor por defecto
	categoria categoria_activo,
	tipo tipo_inmueble not null,
	provincia text not null,
	municipio text not null,
	direccion text not null,
	lat double precision not null check (lat between -90 and 90),
	lng double precision not null check (lng between -180 and 180),
	superficie numeric(10,2) not null check (superficie > 0),
	habitaciones smallint,
	banos smallint,
	anio_construccion smallint,
	cartera_id text not null references carteras(id),
	precio_cartera numeric(12,2),
	deuda numeric(12,2),
	valoracion numeric(12,2),
	precio_manual numeric(12,2),
	renta_mensual_estimada numeric(10,2),
	disponibilidad disponibilidad_activo not null default 'disponible',
	ocupacion ocupacion_activo not null default 'desconocida',
	paso_ejecucion smallint check (paso_ejecucion between 0 and 9),
	creado_en timestamptz not null default now(),
	actualizado_en timestamptz not null default now(),
	-- el paso del procedimiento judicial solo tiene sentido en préstamos
	constraint paso_solo_prestamos check (paso_ejecucion is null or categoria in ('NPL', 'CDR'))
);

create index if not exists activos_provincia_idx on activos (provincia);
create index if not exists activos_categoria_idx on activos (categoria);
create index if not exists activos_disponibilidad_idx on activos (disponibilidad) where disponibilidad = 'disponible';

create table if not exists clientes (
	id text primary key default gen_random_uuid()::text,
	nombre text not null,
	empresa text,
	email text not null,
	telefono text not null,
	estado estado_cliente not null default 'nuevo',
	estado_desde timestamptz not null default now(),
	creado_en timestamptz not null default now(),
	gestor_id text not null references gestores(id),
	confidencialidad_firmada boolean not null default false,
	primera_llamada_en timestamptz,
	ultimo_contacto_en timestamptz,
	pide_llamada boolean not null default false,
	oferta_presentada_en timestamptz,
	oferta_aceptada boolean,
	activo_interes_id text references activos(id) on delete set null,
	capital numeric(12,2),
	-- { provincias[], tipos[], categorias[], presupuestoMin, presupuestoMax, rentabilidadMin, aceptaOcupado }
	preferencias jsonb
);

create index if not exists clientes_estado_idx on clientes (estado);
create index if not exists clientes_gestor_idx on clientes (gestor_id);

create table if not exists interacciones (
	id text primary key default gen_random_uuid()::text,
	cliente_id text not null references clientes(id) on delete cascade,
	gestor_id text not null references gestores(id),
	tipo tipo_interaccion not null,
	resumen text not null,
	fecha timestamptz not null default now()
);

create index if not exists interacciones_cliente_fecha_idx on interacciones (cliente_id, fecha desc);

-- estado_desde se sella solo cuando cambia el estado ------------------------------------
create or replace function sellar_estado_desde() returns trigger language plpgsql as $$
begin
	if new.estado is distinct from old.estado then
		new.estado_desde := now();
	end if;
	return new;
end $$;

drop trigger if exists clientes_estado_desde on clientes;
create trigger clientes_estado_desde before update on clientes
	for each row execute function sellar_estado_desde();

create or replace function sellar_actualizado_en() returns trigger language plpgsql as $$
begin
	new.actualizado_en := now();
	return new;
end $$;

drop trigger if exists activos_actualizado_en on activos;
create trigger activos_actualizado_en before update on activos
	for each row execute function sellar_actualizado_en();

-- seguridad: RLS activado y sin políticas para anon. La aplicación lee desde el servidor con
-- la clave de servicio. Al añadir login, crea políticas para el rol authenticated.
alter table carteras enable row level security;
alter table gestores enable row level security;
alter table activos enable row level security;
alter table clientes enable row level security;
alter table interacciones enable row level security;
