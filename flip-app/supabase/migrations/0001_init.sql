-- FLIP — esquema inicial (BORRADOR de la Fase 0, NO aplicado a ninguna base).
-- Se revisa y aplica en la Fase 2 sobre un proyecto Supabase de desarrollo.
-- Reglas: importes en centavos (bigint), nunca float; RLS activada en toda tabla expuesta;
-- los cambios financieros solo los hace el servidor (service role), nunca el cliente.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create type listing_status   as enum ('draft','active','reserved','sold','removed','blocked');
create type item_condition   as enum ('like_new','excellent','very_good','good','used');
create type offer_status     as enum ('pending','accepted','rejected','countered','expired','withdrawn');
create type order_status     as enum ('created','paid','shipped','delivered','completed','cancelled','disputed','refunded');
create type payment_status   as enum ('pending','authorized','captured','failed','refunded','partially_refunded');
create type shipment_status  as enum ('quoted','label_created','in_transit','delivered','returned','lost');
create type claim_status     as enum ('open','seller_responded','under_review','resolved_refund','resolved_no_refund','closed');
create type user_role        as enum ('user','moderator','admin');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9._]{3,30}$'),
  display_name text not null check (char_length(display_name) between 2 and 60),
  city text, role user_role not null default 'user',
  identity_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references profiles on delete restrict,
  title text not null check (char_length(title) between 5 and 80),
  description text not null default '' check (char_length(description) <= 1000),
  category text not null, brand text, size text,
  condition item_condition not null,
  price_minor bigint not null check (price_minor >= 50000),   -- mín. $500,00
  currency char(3) not null default 'ARS',
  city text, status listing_status not null default 'draft',
  ai_suggested boolean not null default false,                  -- trazabilidad: ¿vino de FLIP AI?
  seller_confirmed_at timestamptz,                              -- el vendedor confirma antes de publicar
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (status <> 'active' or seller_confirmed_at is not null)
);
create index on listings (status, category, created_at desc);
create index on listings using gin (title gin_trgm_ops);

create table listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings on delete cascade,
  storage_path text not null, position smallint not null default 0,
  mime text not null check (mime in ('image/jpeg','image/png','image/webp')),
  bytes integer not null check (bytes <= 8388608), moderated boolean not null default false
);

create table wanted_searches (                                  -- Smart Match: demanda REAL de compradores
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  query text not null check (char_length(query) >= 3), category text,
  max_budget_minor bigint check (max_budget_minor >= 0), city text,
  active boolean not null default true, created_at timestamptz not null default now()
);
create table favorites (user_id uuid references profiles on delete cascade, listing_id uuid references listings on delete cascade, primary key (user_id, listing_id));

create table conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings, buyer_id uuid not null references profiles, seller_id uuid not null references profiles,
  unique (listing_id, buyer_id), check (buyer_id <> seller_id)
);
create table messages (id bigint generated always as identity primary key, conversation_id uuid not null references conversations on delete cascade, sender_id uuid not null references profiles, body text not null check (char_length(body) between 1 and 2000), created_at timestamptz not null default now());
create table offers (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations, proposer_id uuid not null references profiles,
  amount_minor bigint not null check (amount_minor > 0), status offer_status not null default 'pending',
  expires_at timestamptz not null default now() + interval '48 hours', created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings, buyer_id uuid not null references profiles, seller_id uuid not null references profiles,
  offer_id uuid references offers,                               -- el precio de la orden sale SIEMPRE de listing u oferta aceptada, nunca del cliente
  item_price_minor bigint not null check (item_price_minor > 0),
  buyer_protection_minor bigint not null, fixed_fee_minor bigint not null, shipping_minor bigint not null,
  buyer_total_minor bigint not null, seller_payout_minor bigint not null,
  platform_margin_minor bigint not null,                         -- se persiste para alertar margen negativo
  fee_config_snapshot jsonb not null,                            -- tarifas vigentes al momento de la compra
  status order_status not null default 'created', created_at timestamptz not null default now(),
  check (buyer_total_minor = item_price_minor + buyer_protection_minor + fixed_fee_minor + shipping_minor)
);
create table payments (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references orders,
  provider text not null, provider_payment_id text, status payment_status not null default 'pending',
  amount_minor bigint not null, idempotency_key text not null unique, sandbox boolean not null default true,
  created_at timestamptz not null default now(), unique (provider, provider_payment_id)
);
create table webhook_events (                                    -- verificación de firma + deduplicación
  id uuid primary key default gen_random_uuid(), provider text not null, event_id text not null,
  signature_valid boolean not null, payload jsonb not null, processed_at timestamptz, received_at timestamptz not null default now(),
  unique (provider, event_id)
);
create table shipments (id uuid primary key default gen_random_uuid(), order_id uuid not null references orders, carrier text not null, tracking_code text, label_url text, status shipment_status not null default 'quoted', cost_minor bigint not null, updated_at timestamptz not null default now());
create table claims (id uuid primary key default gen_random_uuid(), order_id uuid not null references orders, opened_by uuid not null references profiles, reason text not null, status claim_status not null default 'open', evidence_paths text[] not null default '{}', created_at timestamptz not null default now());
create table reviews (id uuid primary key default gen_random_uuid(), order_id uuid not null unique references orders, author_id uuid not null references profiles, subject_id uuid not null references profiles, stars smallint not null check (stars between 1 and 5), body text check (char_length(body) <= 500), created_at timestamptz not null default now());

-- Libro mayor de doble entrada: el saldo del vendedor es la suma de sus asientos, no un campo editable.
create table ledger_entries (
  id bigint generated always as identity primary key, order_id uuid references orders, account text not null,
  amount_minor bigint not null, kind text not null check (kind in ('hold','release','payout','refund','fee','adjustment')),
  created_at timestamptz not null default now()
);
create table marketplace_config (key text primary key, value jsonb not null, updated_by uuid references profiles, updated_at timestamptz not null default now());
create table audit_log (id bigint generated always as identity primary key, actor_id uuid, action text not null, entity text not null, entity_id text, detail jsonb, ip inet, at timestamptz not null default now());
create table reports (id uuid primary key default gen_random_uuid(), reporter_id uuid not null references profiles, listing_id uuid references listings, reason text not null, status text not null default 'open', created_at timestamptz not null default now());

-- ---------- RLS (muestra; se completa y prueba en la Fase 2) ----------
alter table profiles enable row level security;
alter table listings enable row level security;
alter table wanted_searches enable row level security;
alter table favorites enable row level security;
alter table messages enable row level security;
alter table orders enable row level security;
alter table ledger_entries enable row level security;
alter table audit_log enable row level security;

create policy "perfil público legible" on profiles for select using (true);
create policy "edita su perfil" on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = 'user');
create policy "publicaciones activas visibles" on listings for select using (status = 'active' or seller_id = auth.uid());
create policy "el dueño crea" on listings for insert with check (seller_id = auth.uid());
create policy "el dueño edita" on listings for update using (seller_id = auth.uid()) with check (seller_id = auth.uid());
create policy "búsquedas propias" on wanted_searches for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "favoritos propios" on favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "partes ven la orden" on orders for select using (buyer_id = auth.uid() or seller_id = auth.uid());
-- Sin políticas de insert/update en orders, payments, ledger_entries, audit_log: solo service role (servidor).
