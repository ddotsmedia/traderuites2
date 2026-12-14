# Student login (Supabase)

The student area is at `/student`. It shows "Coming soon" until a Supabase project URL and anon key are set.

## 1. Create the project
1. Sign up at https://supabase.com and create a new project (free plan is fine).
2. Open **SQL Editor**, paste the SQL below, and run it.
3. Open **Authentication > URL Configuration**. Set **Site URL** to `https://traderuite.live` and add `https://traderuite.live/student` under **Redirect URLs**.
4. Open **Project Settings > API** and copy the **Project URL** and the **anon public** key.

## 2. Paste the keys
In `/admin`, open **Settings > Site details, contacts and links > Student login (Supabase)**, paste both values and publish. The site redeploys with login switched on.
(Or set build env vars `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY`.) The anon key is meant to be public; row-level security protects the data.

## SQL
```sql
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  lesson_id text not null,
  done_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.lesson_progress enable row level security;
create policy "read own progress" on public.lesson_progress for select to authenticated using (auth.uid() = user_id);
create policy "add own progress" on public.lesson_progress for insert to authenticated with check (auth.uid() = user_id);
create policy "update own progress" on public.lesson_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own progress" on public.lesson_progress for delete to authenticated using (auth.uid() = user_id);
```

Progress also stays in the browser (`trl-done`), so the Learning Hub and certificate keep working signed out. Signing in merges both.
