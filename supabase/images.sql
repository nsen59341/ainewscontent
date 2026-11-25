-- Run this once in Supabase: SQL Editor (project "ainewscontent").
-- It makes a private storage folder ("bucket") for post pictures.
-- Each person can only see and save pictures in their own folder.

insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', false)
on conflict (id) do nothing;

create policy "Users save their own post pictures"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users see their own post pictures"
  on storage.objects for select to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users replace their own post pictures"
  on storage.objects for update to authenticated
  using (bucket_id = 'post-images' and (storage.foldername(name))[1] = auth.uid()::text);
