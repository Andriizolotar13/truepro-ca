-- ==============================================================================
-- TRUEPRO CANADA (GTA & Ontario MVP) - Supabase Schema & Setup Script
-- Proudly Built in Ontario, Canada 🇨🇦
-- After this file, also run phone-privacy-1-prepare.sql, phone-privacy-2-lock.sql, delete-account.sql, delete-job.sql and job-emails.sql.
-- ==============================================================================

-- 1. EXTENSIONS & TYPES
create extension if not exists "uuid-ossp";

-- 2. PROFILES TABLE (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  role text not null check (role in ('client', 'pro')),
  full_name text not null,
  business_name text,
  phone text not null,
  city text not null,
  province text not null,
  bio text,
  avatar_url text,
  categories text[] default '{}',
  hourly_rate_cad numeric,
  service_radius_km integer default 30,
  is_verified boolean default false,
  is_founding_pro boolean default true,
  portfolio_urls text[] default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Migration support for existing profiles table
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists is_founding_pro boolean default true;
alter table public.profiles add column if not exists portfolio_urls text[] default '{}';

-- 3. JOBS TABLE (requests from clients)
create table if not exists public.jobs (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  category text not null,
  description text not null,
  city text not null,
  province text not null,
  postal_prefix text,
  budget_type text not null check (budget_type in ('fixed', 'hourly', 'quote_needed')),
  budget_cad numeric,
  urgency text not null check (urgency in ('asap', 'this_week', 'flexible')),
  photo_urls text[] default '{}',
  media_urls text[] default '{}',
  status text not null default 'open' check (status in ('open', 'in_progress', 'completed', 'cancelled')),
  selected_pro_id uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Migration support for existing jobs table
alter table public.jobs add column if not exists media_urls text[] default '{}';

-- 4. QUOTES TABLE (bids/proposals from pros)
create table if not exists public.quotes (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.jobs(id) on delete cascade not null,
  pro_id uuid references public.profiles(id) on delete cascade not null,
  price_cad numeric not null,
  price_type text not null check (price_type in ('flat', 'hourly', 'estimate')),
  available_date text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint unique_job_pro_quote unique (job_id, pro_id)
);

-- 5. REVIEWS TABLE
create table if not exists public.reviews (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.jobs(id) on delete cascade not null unique,
  client_id uuid references public.profiles(id) not null,
  pro_id uuid references public.profiles(id) not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. NOTIFICATIONS TABLE
create table if not exists public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('new_job', 'new_quote', 'quote_accepted', 'job_completed')),
  title text not null,
  message text not null,
  link text not null,
  is_read boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Realtime for notifications
alter publication supabase_realtime add table public.notifications;

-- ==============================================================================
-- AUTOMATIC PROFILE CREATION TRIGGER FROM AUTH.USERS
-- ==============================================================================
create or replace function public.handle_new_user()
returns trigger
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, business_name, phone, city, province, bio, avatar_url, is_founding_pro, categories, hourly_rate_cad)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'client'),
    coalesce(new.raw_user_meta_data->>'full_name', 'New User'),
    new.raw_user_meta_data->>'business_name',
    coalesce(new.raw_user_meta_data->>'phone', '+1 (416) 000-0000'),
    coalesce(new.raw_user_meta_data->>'city', 'Toronto'),
    coalesce(new.raw_user_meta_data->>'province', 'ON'),
    new.raw_user_meta_data->>'bio',
    new.raw_user_meta_data->>'avatar_url',
    true,
    case 
      when new.raw_user_meta_data->>'categories' is not null 
      then string_to_array(new.raw_user_meta_data->>'categories', ',') 
      else '{}'::text[]
    end,
    nullif(new.raw_user_meta_data->>'hourly_rate_cad', '')::numeric
  )
  on conflict (id) do update set
    avatar_url = coalesce(excluded.avatar_url, profiles.avatar_url);
  return new;
end;
$$ language plpgsql;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- AUTOMATED NOTIFICATION TRIGGERS
-- ==============================================================================

-- 1. New Job Notification for matching Pros
create or replace function public.notify_pros_on_new_job()
returns trigger
security definer set search_path = public
as $$
declare
  pro_record record;
begin
  for pro_record in 
    select id from public.profiles 
    where role = 'pro' 
      and city = new.city 
      and province = new.province
      and (array_length(categories, 1) is null or new.category = any(categories))
  loop
    insert into public.notifications (user_id, type, title, message, link)
    values (
      pro_record.id,
      'new_job',
      'New ' || new.category || ' Job in ' || new.city,
      new.title,
      '/jobs/' || new.id
    );
  end loop;
  return new;
end;
$$ language plpgsql;

drop trigger if exists on_job_created_notify_pros on public.jobs;
create trigger on_job_created_notify_pros
  after insert on public.jobs
  for each row execute procedure public.notify_pros_on_new_job();

-- 2. New Quote Notification for Client
create or replace function public.notify_client_on_new_quote()
returns trigger
security definer set search_path = public
as $$
declare
  v_client_id uuid;
  v_job_title text;
  v_pro_name text;
begin
  select client_id, title into v_client_id, v_job_title from public.jobs where id = new.job_id;
  select full_name into v_pro_name from public.profiles where id = new.pro_id;

  insert into public.notifications (user_id, type, title, message, link)
    values (
      v_client_id,
      'new_quote',
      'New Quote ($' || new.price_cad || ' CAD)',
      v_pro_name || ' sent a quote for "' || v_job_title || '"',
      '/jobs/' || new.job_id
    );
  return new;
end;
$$ language plpgsql;

drop trigger if exists on_quote_created_notify_client on public.quotes;
create trigger on_quote_created_notify_client
  after insert on public.quotes
  for each row execute procedure public.notify_client_on_new_quote();

-- 3. Quote Accepted Notification for Pro
create or replace function public.notify_pro_on_quote_accepted()
returns trigger
security definer set search_path = public
as $$
declare
  v_job_title text;
  v_client_phone text;
begin
  if new.status = 'accepted' and (old.status is distinct from 'accepted') then
    select j.title, p.phone into v_job_title, v_client_phone 
    from public.jobs j 
    join public.profiles p on p.id = j.client_id 
    where j.id = new.job_id;

    insert into public.notifications (user_id, type, title, message, link)
    values (
      new.pro_id,
      'quote_accepted',
      'Quote Accepted! 🎉',
      'Your quote for "' || v_job_title || '" was accepted! Client phone: ' || v_client_phone,
      '/jobs/' || new.job_id
    );
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists on_quote_accepted_notify_pro on public.quotes;
create trigger on_quote_accepted_notify_pro
  after update on public.quotes
  for each row execute procedure public.notify_pro_on_quote_accepted();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.quotes enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Jobs policies
create policy "Jobs are viewable by everyone" on public.jobs for select using (true);
create policy "Clients can insert own jobs" on public.jobs for insert with check (auth.uid() = client_id);
create policy "Clients can update own jobs" on public.jobs for update using (auth.uid() = client_id);

-- Quotes policies
create policy "Quotes viewable by job client or quote pro" on public.quotes for select using (
  auth.uid() = pro_id or auth.uid() in (select client_id from public.jobs where id = job_id)
);
create policy "Pros can insert own quotes" on public.quotes for insert with check (auth.uid() = pro_id);
create policy "Pros or clients can update quotes" on public.quotes for update using (
  auth.uid() = pro_id or auth.uid() in (select client_id from public.jobs where id = job_id)
);

-- Reviews policies
create policy "Reviews are viewable by everyone" on public.reviews for select using (true);
create policy "Clients can insert review for completed jobs" on public.reviews for insert with check (auth.uid() = client_id);

-- Notifications policies
create policy "Users can view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on public.notifications for update using (auth.uid() = user_id);

-- ==============================================================================
-- SUPABASE STORAGE BUCKETS (FOR MEDIA & AVATARS)
-- ==============================================================================

-- 1. General Media Bucket (Photos & Short Videos up to 50MB)
insert into storage.buckets (id, name, public) 
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Media files are publicly accessible" on storage.objects 
for select using (bucket_id = 'media');

create policy "Authenticated users can upload media" on storage.objects 
for insert with check (bucket_id = 'media' and auth.role() = 'authenticated');

create policy "Authenticated users can update their media" on storage.objects 
for update using (bucket_id = 'media' and auth.role() = 'authenticated');

-- 2. Avatars Bucket
insert into storage.buckets (id, name, public) 
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Avatars are publicly accessible" on storage.objects 
for select using (bucket_id = 'avatars');

create policy "Authenticated users can upload avatars" on storage.objects 
for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

-- 3. Legacy job-photos bucket compatibility
insert into storage.buckets (id, name, public) 
values ('job-photos', 'job-photos', true)
on conflict (id) do nothing;

create policy "Job photos are publicly accessible" on storage.objects 
for select using (bucket_id = 'job-photos');

create policy "Authenticated users can upload job photos" on storage.objects 
for insert with check (bucket_id = 'job-photos' and auth.role() = 'authenticated');
