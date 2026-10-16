-- Ghurfatna Supabase Schema
-- Run this in your Supabase SQL editor

create extension if not exists "pgcrypto";

create table letters (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  body        text not null,
  unlock_at   timestamptz not null,
  sticker     text,
  kind        text not null default 'daily' check (kind in ('daily','occasion','special')),
  opened_at   timestamptz
);

create table guestbook (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('koka','loza')),
  message     text not null,
  mood        text,
  created_at  timestamptz not null default now()
);

create table wishes (
  id          uuid primary key default gen_random_uuid(),
  text        text not null,
  added_by    text not null check (added_by in ('koka','loza')),
  done        boolean not null default false,
  done_at     timestamptz,
  created_at  timestamptz not null default now()
);

create table achievements (
  key          text primary key,
  unlocked_at  timestamptz not null default now()
);

create table quiz_runs (
  id          uuid primary key default gen_random_uuid(),
  score       int not null,
  total       int not null,
  created_at  timestamptz not null default now()
);

create table drawings (
  id            uuid primary key default gen_random_uuid(),
  author        text not null check (author in ('koka','loza')),
  storage_path  text not null,
  created_at    timestamptz not null default now()
);

create table white_page (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('koka','loza')),
  line        text not null,
  created_at  timestamptz not null default now()
);

create table gate_attempts (
  id          bigserial primary key,
  ip          text not null,
  created_at  timestamptz not null default now()
);

-- RLS enabled without policies = no browser access, all via service role
alter table letters        enable row level security;
alter table guestbook      enable row level security;
alter table wishes         enable row level security;
alter table achievements   enable row level security;
alter table quiz_runs      enable row level security;
alter table drawings       enable row level security;
alter table white_page     enable row level security;
alter table gate_attempts  enable row level security;

-- Indexes for performance
create index if not exists letters_unlock_at_idx on letters(unlock_at);
create index if not exists guestbook_created_at_idx on guestbook(created_at);
create index if not exists wishes_done_idx on wishes(done);
