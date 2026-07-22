-- Create listings table
create table listings (
  id uuid default gen_random_uuid() primary key,
  farmer_id uuid references auth.users not null,
  title text not null,
  crop_type text not null,
  quantity numeric not null,
  moisture numeric not null,
  price numeric not null,
  location text not null,
  description text,
  status text check (status in ('active', 'draft', 'sold')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table listings enable row level security;

-- Policies
create policy "Listings are viewable by everyone." on listings
  for select using (true);

create policy "Farmers can insert their own listings." on listings
  for insert with check (auth.uid() = farmer_id);

create policy "Farmers can update own listings." on listings
  for update using (auth.uid() = farmer_id);

create policy "Farmers can delete own listings." on listings
  for delete using (auth.uid() = farmer_id);
