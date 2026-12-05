# Live Cloud Admin Setup Guide (Supabase — 100% Free)

Is setup ke baad aap **`admin.html`** par apne Email + Password se kisi bhi phone ya laptop se login karke:
- Real work photos upload kar sakte hain
- Client reviews approve / hide / delete kar sakte hain
- Budget Calculator ke rates, Stats, FAQs, aur Contact number **1 second me live** update kar sakte hain (bina `push-website.bat` chalaye).

---

## Step 1: Free Supabase Project Banayein
1. [supabase.com](https://supabase.com) par free account banayein aur **New Project** par click karein.
2. Project name rakhein (jaise `hd-home-furniture`), ek database password set karein, aur **Mumbai (ap-south-1)** region choose karein.

## Step 2: Database Tables & Security Rules (SQL Run Karein)
1. Left sidebar me **SQL Editor → New Query** kholein.
2. Niche diya poora SQL paste karke **Run** dabayein:

```sql
DO $$
BEGIN
  create table if not exists public.site_settings (
    id text primary key,
    data jsonb not null,
    updated_at timestamptz default now()
  );
  alter table public.site_settings enable row level security;

  begin
    create policy "Public can read site settings" on public.site_settings for select to anon, authenticated using (true);
  exception when duplicate_object then null;
  end;

  begin
    create policy "Only authenticated admin can update site settings" on public.site_settings for all to authenticated using (true) with check (true);
  exception when duplicate_object then null;
  end;

  create table if not exists public.reviews (
    id text primary key,
    name text not null,
    email text,
    city text,
    work text,
    rating integer not null default 5,
    message text not null,
    photo text,
    approved boolean not null default true,
    created_at timestamptz default now()
  );
  alter table public.reviews enable row level security;

  begin
    create policy "Public can read approved reviews" on public.reviews for select to anon using (approved = true);
  exception when duplicate_object then null;
  end;

  begin
    create policy "Admin can read all reviews" on public.reviews for select to authenticated using (true);
  exception when duplicate_object then null;
  end;

  begin
    create policy "Anyone can submit feedback" on public.reviews for insert to anon, authenticated with check (true);
  exception when duplicate_object then null;
  end;

  begin
    create policy "Only admin can moderate or delete reviews" on public.reviews for update to authenticated using (true) with check (true);
  exception when duplicate_object then null;
  end;

  begin
    create policy "Only admin can delete reviews" on public.reviews for delete to authenticated using (true);
  exception when duplicate_object then null;
  end;

  insert into storage.buckets (id, name, public)
  values ('furniture-media', 'furniture-media', true)
  on conflict (id) do nothing;

  begin
    create policy "Public can view uploaded furniture photos" on storage.objects for select to anon, authenticated using (bucket_id = 'furniture-media');
  exception when duplicate_object then null;
  end;

  begin
    create policy "Only admin can upload furniture photos" on storage.objects for insert to authenticated with check (bucket_id = 'furniture-media');
  exception when duplicate_object then null;
  end;

  begin
    create policy "Only admin can delete furniture photos" on storage.objects for delete to authenticated using (bucket_id = 'furniture-media');
  exception when duplicate_object then null;
  end;
END $$;
```

## Step 3: Apna Private Admin Login Banayein
1. Left sidebar me **Authentication → Providers → Email** me jaake **Confirm email** off rehne dein ya **Users** se add karein.
2. **Authentication → Sign In / Providers** me **Allow new users to sign up** ko **OFF** kar dein (taaki sirf aap hi admin ban sakein).
3. **Authentication → Users → Add user → Create new user** par click karein, apna **Email** aur **Password** daalein (**Auto Confirm User** tick rakhein).

## Step 4: Website Me URL & Key Daalein
1. Supabase me **Project Settings → API** par jayein.
2. Wahan se **Project URL** aur **anon / public key** copy karein.
3. Apne folder ki file `cloud-config.js` kholein aur dono paste karein:
   ```js
   window.HD_CLOUD_CONFIG = {
     supabaseUrl: 'https://YOUR-PROJECT-ID.supabase.co',
     supabaseAnonKey: 'YOUR-ANON-KEY',
     storageBucket: 'furniture-media'
   };
   ```
4. Ek baar `push-website.bat` chala kar GitHub/Vercel par push kar dein.

Bas! Iske baad `https://your-site.com/admin.html` kholein, apne email/password se login karein, aur sab kuch live manage karein!
