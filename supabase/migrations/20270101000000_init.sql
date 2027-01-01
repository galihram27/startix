-- Startix: tabel, keamanan baris (RLS), fungsi, dan bucket penyimpanan

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 3 and 100),
  created_at timestamptz not null default now()
);

create table public.artworks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 150),
  description text not null check (char_length(description) between 1 and 2000),
  category text not null check (category in ('video', 'image', 'audio', 'animation')),
  main_path text,               -- NULL hanya untuk data contoh
  main_original_name text,
  main_mime text,
  main_size bigint check (main_size > 0),
  main_width int check (main_width > 0),
  main_height int check (main_height > 0),
  main_duration int check (main_duration >= 0),   -- detik
  thumbnail_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index artworks_created_at_idx on public.artworks (created_at desc);
create index artworks_user_id_idx on public.artworks (user_id);

create table public.artwork_media (
  id bigint generated always as identity primary key,
  artwork_id bigint not null references public.artworks (id) on delete cascade,
  type text not null check (type in ('audio', 'image', 'animation')),
  title text not null check (char_length(title) between 1 and 150),
  path text not null,
  original_name text not null,
  mime text not null,
  size bigint not null check (size > 0),
  duration int check (duration >= 0),
  sort_order smallint not null default 0,
  -- maksimal 3 foto, 1 audio, 1 animasi per karya
  check (sort_order between 0 and case when type = 'image' then 2 else 0 end),
  unique (artwork_id, type, sort_order)
);

-- Profil dibuat otomatis saat akun baru terdaftar
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, trim(new.raw_user_meta_data ->> 'name'));
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger artworks_touch before update on public.artworks
  for each row execute function public.touch_updated_at();

-- Hak akses: semua yang sudah masuk boleh membaca, hanya pemilik yang boleh mengubah
alter table public.profiles enable row level security;
alter table public.artworks enable row level security;
alter table public.artwork_media enable row level security;

revoke all on public.profiles, public.artworks, public.artwork_media from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.artworks, public.artwork_media to authenticated;
grant all on public.profiles, public.artworks, public.artwork_media to service_role;

create policy "baca profil" on public.profiles for select to authenticated using (true);
create policy "baca karya" on public.artworks for select to authenticated using (true);
create policy "tambah karya sendiri" on public.artworks for insert to authenticated
  with check (user_id = (select auth.uid())
    and split_part(main_path, '/', 1) = (select auth.uid())::text
    and split_part(thumbnail_path, '/', 1) = (select auth.uid())::text);
create policy "ubah karya sendiri" on public.artworks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and split_part(main_path, '/', 1) = (select auth.uid())::text
    and split_part(thumbnail_path, '/', 1) = (select auth.uid())::text);
create policy "hapus karya sendiri" on public.artworks for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "baca media" on public.artwork_media for select to authenticated using (true);
create policy "tambah media sendiri" on public.artwork_media for insert to authenticated
  with check (split_part(path, '/', 1) = (select auth.uid())::text
    and exists (select 1 from public.artworks a
                where a.id = artwork_id and a.user_id = (select auth.uid())));
create policy "hapus media sendiri" on public.artwork_media for delete to authenticated
  using (exists (select 1 from public.artworks a
                 where a.id = artwork_id and a.user_id = (select auth.uid())));

-- Galeri: pencarian, filter, urutan, dan paginasi
create function public.search_artworks(
  p_q text default null, p_category text default null, p_sort text default 'terbaru',
  p_owner uuid default null, p_page int default 1, p_size int default 6
) returns table (
  id bigint, user_id uuid, creator_name text, title text, category text,
  main_duration int, thumbnail_path text, created_at timestamptz, total_count bigint
) language sql stable set search_path = '' as $$
  select a.id, a.user_id, p.name, a.title, a.category,
         a.main_duration, a.thumbnail_path, a.created_at, count(*) over ()
  from public.artworks a join public.profiles p on p.id = a.user_id
  where (coalesce(trim(p_q), '') = ''
         or position(lower(trim(p_q)) in lower(a.title)) > 0
         or position(lower(trim(p_q)) in lower(p.name)) > 0)
    and (p_category is null or a.category = p_category)
    and (p_owner is null or a.user_id = p_owner)
  order by
    case when p_sort = 'judul' then lower(a.title) end asc,
    case when p_sort = 'terlama' then a.created_at end asc,
    a.created_at desc, a.id desc
  limit least(greatest(p_size, 1), 50)
  offset (greatest(p_page, 1) - 1) * least(greatest(p_size, 1), 50)
$$;

-- Simpan karya dan media dalam satu transaksi. p_id NULL berarti karya baru.
-- Mengembalikan id karya dan daftar berkas lama yang boleh dihapus dari Storage.
create function public.save_artwork(
  p_id bigint, p_data jsonb, p_add_media jsonb default '[]', p_remove_media bigint[] default '{}'
) returns jsonb language plpgsql set search_path = '' as $$
declare
  d public.artworks;
  old public.artworks;
  v_id bigint;
  v_removed text[] := '{}';
  v_media text[];
begin
  d := jsonb_populate_record(null::public.artworks, p_data);
  if p_id is null then
    insert into public.artworks (title, description, category, main_path, main_original_name,
      main_mime, main_size, main_width, main_height, main_duration, thumbnail_path)
    values (d.title, d.description, d.category, d.main_path, d.main_original_name,
      d.main_mime, d.main_size, d.main_width, d.main_height, d.main_duration, d.thumbnail_path)
    returning id into v_id;
  else
    select * into old from public.artworks
      where id = p_id and user_id = auth.uid() for update;
    if not found then
      raise exception 'Karya tidak ditemukan' using errcode = 'P0002';
    end if;
    if d.category is distinct from old.category and d.main_path is not distinct from old.main_path then
      raise exception 'Kategori baru memerlukan berkas utama baru' using errcode = '22023';
    end if;
    update public.artworks set title = d.title, description = d.description, category = d.category,
      main_path = d.main_path, main_original_name = d.main_original_name, main_mime = d.main_mime,
      main_size = d.main_size, main_width = d.main_width, main_height = d.main_height,
      main_duration = d.main_duration, thumbnail_path = d.thumbnail_path
    where id = p_id;
    v_id := p_id;
    if old.main_path is distinct from d.main_path and old.main_path is not null then
      v_removed := v_removed || old.main_path;
    end if;
    if old.thumbnail_path <> d.thumbnail_path then
      v_removed := v_removed || old.thumbnail_path;
    end if;
    with gone as (
      delete from public.artwork_media
      where artwork_id = v_id and id = any (p_remove_media) returning path
    ) select coalesce(array_agg(path), '{}') into v_media from gone;
    v_removed := v_removed || v_media;
  end if;

  insert into public.artwork_media
    (artwork_id, type, title, path, original_name, mime, size, duration, sort_order)
  select v_id, m.type, m.title, m.path, m.original_name, m.mime, m.size, m.duration,
         coalesce(m.sort_order, 0)
  from jsonb_populate_recordset(null::public.artwork_media, p_add_media) m;

  return jsonb_build_object('id', v_id, 'removed_paths', to_jsonb(v_removed));
end $$;

-- Hapus karya, kembalikan semua berkasnya untuk dihapus dari Storage
create function public.delete_artwork(p_id bigint) returns text[]
language plpgsql set search_path = '' as $$
declare
  v_paths text[];
  v_row public.artworks;
begin
  select coalesce(array_agg(path), '{}') into v_paths
    from public.artwork_media where artwork_id = p_id;
  delete from public.artworks where id = p_id and user_id = auth.uid() returning * into v_row;
  if not found then
    raise exception 'Karya tidak ditemukan' using errcode = 'P0002';
  end if;
  return array_remove(v_paths || array[v_row.main_path, v_row.thumbnail_path], null);
end $$;

revoke execute on function public.search_artworks, public.save_artwork, public.delete_artwork from public, anon;
grant execute on function public.search_artworks, public.save_artwork, public.delete_artwork to authenticated;

-- Penyimpanan berkas: jalur selalu {id pengguna}/{uuid}.{ekstensi}
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artworks', 'artworks', true, 52428800, array[
  'video/mp4', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a']);

create policy "unggah ke folder sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'artworks'
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lihat berkas sendiri" on storage.objects for select to authenticated
  using (bucket_id = 'artworks' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "hapus berkas sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'artworks' and (storage.foldername(name))[1] = (select auth.uid())::text);
