create extension if not exists "uuid-ossp";

-- ==========================================
-- PROFILES
-- ==========================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  avatar_url text,
  role text not null default 'client'
    check (role in ('client', 'professional')),
  city text,
  state text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- CATEGORIES
-- ==========================================

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  icon text,
  description text,
  created_at timestamptz not null default now()
);

-- ==========================================
-- PROFESSIONAL PROFILES
-- ==========================================

create table if not exists public.professional_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  description text,
  experience_years integer default 0,
  hourly_rate numeric(10,2),
  service_radius integer default 10,
  verified boolean default false,
  rating numeric(3,2) default 0,
  total_reviews integer default 0,
  total_services integer default 0,
  available boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- PROFESSIONAL CATEGORIES
-- ==========================================

create table if not exists public.professional_categories (
  professional_id uuid references public.professional_profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  primary key (professional_id, category_id)
);

-- ==========================================
-- SERVICE REQUESTS
-- ==========================================

create table if not exists public.service_requests (
  id uuid primary key default uuid_generate_v4(),

  client_id uuid not null references public.profiles(id) on delete cascade,

  category_id uuid references public.categories(id),

  professional_id uuid references public.profiles(id),

  title text not null,
  description text not null,

  city text,
  state text,
  address text,

  preferred_date date,
  preferred_time text,

  budget numeric(10,2),

  status text not null default 'open'
    check (
      status in (
        'open',
        'quoted',
        'accepted',
        'in_progress',
        'completed',
        'cancelled'
      )
    ),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- SERVICE IMAGES
-- ==========================================

create table if not exists public.service_images (
  id uuid primary key default uuid_generate_v4(),

  service_request_id uuid not null
    references public.service_requests(id)
    on delete cascade,

  url text not null,

  created_at timestamptz not null default now()
);

-- ==========================================
-- QUOTES
-- ==========================================

create table if not exists public.quotes (
  id uuid primary key default uuid_generate_v4(),

  service_request_id uuid not null
    references public.service_requests(id)
    on delete cascade,

  professional_id uuid not null
    references public.profiles(id)
    on delete cascade,

  amount numeric(10,2) not null,

  description text,

  estimated_days integer,

  status text not null default 'pending'
    check (
      status in (
        'pending',
        'accepted',
        'rejected'
      )
    ),

  created_at timestamptz not null default now()
);

-- ==========================================
-- REVIEWS
-- ==========================================

create table if not exists public.reviews (
  id uuid primary key default uuid_generate_v4(),

  service_request_id uuid not null
    references public.service_requests(id)
    on delete cascade,

  client_id uuid not null
    references public.profiles(id)
    on delete cascade,

  professional_id uuid not null
    references public.profiles(id)
    on delete cascade,

  rating integer not null
    check (rating between 1 and 5),

  comment text,

  created_at timestamptz not null default now(),

  unique(service_request_id, client_id)
);

-- ==========================================
-- FAVORITES
-- ==========================================

create table if not exists public.favorites (
  client_id uuid references public.profiles(id) on delete cascade,
  professional_id uuid references public.profiles(id) on delete cascade,

  created_at timestamptz not null default now(),

  primary key(client_id, professional_id)
);

-- ==========================================
-- CONVERSATIONS
-- ==========================================

create table if not exists public.conversations (
  id uuid primary key default uuid_generate_v4(),

  client_id uuid not null references public.profiles(id) on delete cascade,

  professional_id uuid not null references public.profiles(id) on delete cascade,

  service_request_id uuid references public.service_requests(id),

  created_at timestamptz not null default now(),

  unique(client_id, professional_id, service_request_id)
);

-- ==========================================
-- MESSAGES
-- ==========================================

create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),

  conversation_id uuid not null
    references public.conversations(id)
    on delete cascade,

  sender_id uuid not null
    references public.profiles(id)
    on delete cascade,

  content text not null,

  read boolean default false,

  created_at timestamptz not null default now()
);

-- ==========================================
-- CATEGORIES SEED
-- ==========================================

insert into public.categories (name, icon, description)
values
('Eletricista', '⚡', 'Instalações e reparos elétricos'),
('Encanador', '🚰', 'Problemas hidráulicos e vazamentos'),
('Ar-condicionado', '❄️', 'Instalação e manutenção de ar-condicionado'),
('Pintor', '🎨', 'Pintura residencial e comercial'),
('Pedreiro', '🧱', 'Obras e reformas'),
('Marceneiro', '🪚', 'Móveis e trabalhos em madeira'),
('Montador', '🪑', 'Montagem de móveis'),
('Chaveiro', '🔑', 'Chaves, fechaduras e segurança')
on conflict (name) do nothing;

-- ==========================================
-- RLS
-- ==========================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.professional_profiles enable row level security;
alter table public.professional_categories enable row level security;
alter table public.service_requests enable row level security;
alter table public.service_images enable row level security;
alter table public.quotes enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- ==========================================
-- PROFILES POLICIES
-- ==========================================

create policy "Profiles are publicly readable"
on public.profiles
for select
to authenticated
using (true);

create policy "Users update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users insert own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

-- ==========================================
-- CATEGORIES
-- ==========================================

create policy "Categories readable"
on public.categories
for select
to authenticated
using (true);

-- ==========================================
-- PROFESSIONAL PROFILES
-- ==========================================

create policy "Professional profiles readable"
on public.professional_profiles
for select
to authenticated
using (true);

create policy "Professional manages own profile"
on public.professional_profiles
for all
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- ==========================================
-- PROFESSIONAL CATEGORIES
-- ==========================================

create policy "Professional categories readable"
on public.professional_categories
for select
to authenticated
using (true);

create policy "Professional manages own categories"
on public.professional_categories
for all
to authenticated
using (auth.uid() = professional_id)
with check (auth.uid() = professional_id);

-- ==========================================
-- SERVICE REQUESTS
-- ==========================================

create policy "Clients read own requests"
on public.service_requests
for select
to authenticated
using (
  client_id = auth.uid()
  or professional_id = auth.uid()
);

create policy "Clients create requests"
on public.service_requests
for insert
to authenticated
with check (client_id = auth.uid());

create policy "Clients update own requests"
on public.service_requests
for update
to authenticated
using (client_id = auth.uid())
with check (client_id = auth.uid());

-- ==========================================
-- QUOTES
-- ==========================================

create policy "Quotes readable by involved users"
on public.quotes
for select
to authenticated
using (
  professional_id = auth.uid()
  or exists (
    select 1
    from public.service_requests sr
    where sr.id = service_request_id
    and sr.client_id = auth.uid()
  )
);

create policy "Professionals create quotes"
on public.quotes
for insert
to authenticated
with check (professional_id = auth.uid());

create policy "Professionals update own quotes"
on public.quotes
for update
to authenticated
using (professional_id = auth.uid())
with check (professional_id = auth.uid());

-- ==========================================
-- REVIEWS
-- ==========================================

create policy "Reviews readable"
on public.reviews
for select
to authenticated
using (true);

create policy "Clients create reviews"
on public.reviews
for insert
to authenticated
with check (client_id = auth.uid());

-- ==========================================
-- FAVORITES
-- ==========================================

create policy "Users manage own favorites"
on public.favorites
for all
to authenticated
using (client_id = auth.uid())
with check (client_id = auth.uid());

-- ==========================================
-- CONVERSATIONS
-- ==========================================

create policy "Conversation participants"
on public.conversations
for select
to authenticated
using (
  client_id = auth.uid()
  or professional_id = auth.uid()
);

create policy "Users create conversations"
on public.conversations
for insert
to authenticated
with check (
  client_id = auth.uid()
  or professional_id = auth.uid()
);

-- ==========================================
-- MESSAGES
-- ==========================================

create policy "Conversation messages readable"
on public.messages
for select
to authenticated
using (
  exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
    and (
      c.client_id = auth.uid()
      or c.professional_id = auth.uid()
    )
  )
);

create policy "Conversation participants send messages"
on public.messages
for insert
to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
    and (
      c.client_id = auth.uid()
      or c.professional_id = auth.uid()
    )
  )
);

-- ==========================================
-- PROFILE CREATION TRIGGER
-- ==========================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    name,
    email,
    role
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Usuário'),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'client')
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();