-- Supabase > SQL Editor'da bir marta ishga tushiring. Qayta ishga tushirish xavfsiz.

create table if not exists settings (
  id int primary key default 1 check (id = 1),
  theme text not null default 'auto' check (theme in ('auto', 'light', 'dark', 'green')),
  general_enabled boolean not null default true,
  general_count int not null default 30 check (general_count between 1 and 200),
  general_minutes int check (general_minutes between 1 and 600) -- null = vaqtsiz
);
insert into settings (id) values (1) on conflict do nothing;

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  type text not null default 'qonun' check (type in ('qonun', 'qonunosti')),
  active boolean not null default true,
  question_count int not null default 20 check (question_count between 1 and 200),
  minutes int check (minutes between 1 and 600), -- null = vaqtsiz
  created_at timestamptz not null default now()
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  text text not null,
  options jsonb not null,
  correct int not null,
  explanation text,
  -- Almashtirilgan savollar o'chirilmaydi: boshlangan testlar ularni tekshira olishi kerak.
  archived boolean not null default false,
  position int not null default 0
);
create index if not exists questions_document on questions (document_id) where not archived;

create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade, -- null = umumiy test
  question_ids uuid[] not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists attempts_document on attempts (document_id);

create table if not exists visits (
  visitor_id uuid not null,
  day date not null,
  primary key (visitor_id, day)
);

create table if not exists login_failures (
  ip_hash text not null,
  at timestamptz not null default now()
);

-- Supabase'ning ochiq API'si orqali jadvallarga kirishni yopadi.
-- Sayt bazaga to'g'ridan-to'g'ri DATABASE_URL orqali ulanadi.
alter table settings enable row level security;
alter table documents enable row level security;
alter table questions enable row level security;
alter table attempts enable row level security;
alter table visits enable row level security;
alter table login_failures enable row level security;
