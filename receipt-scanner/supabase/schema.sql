-- Receipt Scanner & Budget Tracker schema
-- Run in Supabase SQL Editor

create extension if not exists "uuid-ossp";

create table if not exists public.receipts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null default auth.uid(),
  merchant text not null,
  date date not null,
  total numeric(10, 2) not null,
  category text not null check (category in ('food', 'transport', 'shopping', 'utilities', 'other')),
  items jsonb not null default '[]'::jsonb,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists receipts_user_id_idx on public.receipts (user_id);
create index if not exists receipts_date_idx on public.receipts (date desc);
create index if not exists receipts_category_idx on public.receipts (category);

alter table public.receipts enable row level security;

create policy "Users can view own receipts"
  on public.receipts for select
  using (auth.uid() = user_id);

create policy "Users can insert own receipts"
  on public.receipts for insert
  with check (auth.uid() = user_id);

create policy "Users can update own receipts"
  on public.receipts for update
  using (auth.uid() = user_id);

create policy "Users can delete own receipts"
  on public.receipts for delete
  using (auth.uid() = user_id);

-- Storage bucket for receipt images
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', true)
on conflict (id) do nothing;

create policy "Users can upload receipt images"
  on storage.objects for insert
  with check (bucket_id = 'receipts' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Receipt images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'receipts');

create policy "Users can delete own receipt images"
  on storage.objects for delete
  using (bucket_id = 'receipts' and auth.uid()::text = (storage.foldername(name))[1]);
