-- ============================================================
-- Shape Tracker — schema completo
-- Rode este arquivo no SQL Editor do Supabase (uma vez).
-- ============================================================

-- ---------- Perfis ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  locale text not null default 'pt-BR',
  kcal_target integer not null default 2200,
  protein_target integer not null default 170,
  carbs_target integer not null default 200,
  fat_target integer not null default 60,
  water_target numeric not null default 3.5,
  goal_weight numeric,
  goal_fat numeric,
  created_at timestamptz not null default now()
);

-- cria o profile automaticamente no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Plano de treino (por usuário, editável) ----------
create table if not exists public.workout_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  weekday smallint, -- 0=dom ... 6=sáb (opcional)
  cardio text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.plan_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  day_id uuid not null references public.workout_days (id) on delete cascade,
  name text not null,
  target_sets smallint not null default 3,
  target_reps text not null default '10',
  position integer not null default 0
);

-- ---------- Plano alimentar (por usuário, editável) ----------
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text,
  protein_g integer not null default 0,
  kcal integer not null default 0,
  position integer not null default 0
);

-- ---------- Ingredientes das refeições (pra lista de compras) ----------
create table if not exists public.meal_ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  meal_id uuid not null references public.meals (id) on delete cascade,
  food text not null,
  quantity numeric not null default 0,
  unit text not null default 'g', -- g, ml, un
  position integer not null default 0
);

-- ---------- Medições (bioimpedância) ----------
create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  weight numeric not null,
  body_fat numeric,
  muscle_mass numeric,
  visceral_fat numeric,
  water_pct numeric,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

-- ---------- Registro de treinos ----------
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  day_id uuid references public.workout_days (id) on delete set null,
  day_name text not null, -- snapshot (plano pode mudar depois)
  date date not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workout_log_id uuid not null references public.workout_logs (id) on delete cascade,
  exercise text not null,
  set_number smallint not null default 1,
  reps smallint,
  load numeric
);

-- ---------- Registro de dieta ----------
create table if not exists public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  meal_id uuid not null references public.meals (id) on delete cascade,
  unique (user_id, date, meal_id)
);

create table if not exists public.water_logs (
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  liters numeric not null default 0,
  primary key (user_id, date)
);

-- ---------- Índices ----------
create index if not exists idx_measurements_user_date on public.measurements (user_id, date);
create index if not exists idx_workout_logs_user_date on public.workout_logs (user_id, date);
create index if not exists idx_set_logs_user on public.set_logs (user_id);
create index if not exists idx_meal_logs_user_date on public.meal_logs (user_id, date);
create index if not exists idx_meal_ingredients_user on public.meal_ingredients (user_id, meal_id);

-- ---------- RLS: cada usuário só vê o que é dele ----------
alter table public.profiles enable row level security;
alter table public.workout_days enable row level security;
alter table public.plan_exercises enable row level security;
alter table public.meals enable row level security;
alter table public.meal_ingredients enable row level security;
alter table public.measurements enable row level security;
alter table public.workout_logs enable row level security;
alter table public.set_logs enable row level security;
alter table public.meal_logs enable row level security;
alter table public.water_logs enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own workout_days" on public.workout_days
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own plan_exercises" on public.plan_exercises
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own meals" on public.meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own meal_ingredients" on public.meal_ingredients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own measurements" on public.measurements
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own workout_logs" on public.workout_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own set_logs" on public.set_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own meal_logs" on public.meal_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own water_logs" on public.water_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
