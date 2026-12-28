-- Úložiště pro appku na údaje hostů. Vložit celé do Supabase > SQL Editor a spustit jednou.
-- Všechna data jsou zašifrovaná už v appce. Databáze vidí jen kód pobytu a datum smazání.
create extension if not exists pg_cron;

create table if not exists public.schranky (
  id text primary key,
  nastaveni text not null,
  verze integer not null default 1,
  zmeneno timestamptz not null default now()
);
create table if not exists public.pobyty (
  schranka text not null references public.schranky(id) on delete cascade,
  id text not null,
  data text not null,
  verze integer not null default 1,
  smazat_po date not null,
  primary key (schranka, id)
);
create index if not exists pobyty_smazat on public.pobyty (smazat_po);
create table if not exists public.zasilky (
  id bigint generated always as identity primary key,
  schranka text not null,
  pobyt text not null,
  data text not null,
  vytvoreno timestamptz not null default now(),
  foreign key (schranka, pobyt) references public.pobyty(schranka, id) on delete cascade
);
create index if not exists zasilky_pobyt on public.zasilky (schranka, pobyt);
create table if not exists public.zakladaci_kod (kod text primary key);

-- K tabulkám se zvenku nikdo nedostane, jen k funkcím níže.
alter table public.schranky enable row level security;
alter table public.pobyty enable row level security;
alter table public.zasilky enable row level security;
alter table public.zakladaci_kod enable row level security;
revoke all on public.schranky, public.pobyty, public.zasilky, public.zakladaci_kod from anon, authenticated;

create or replace function public.h_schranka(p_tajne text) returns text
language sql immutable set search_path = '' as
$$ select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_tajne, 'UTF8')), 'hex') $$;

create or replace function public.h_uklid() returns void
language sql security definer set search_path = '' as
$$ delete from public.pobyty where smazat_po < current_date $$;

-- Majitelka: uložit nastavení. Poprvé je potřeba zakládací kód.
create or replace function public.uloz_nastaveni(p_tajne text, p_data text, p_verze integer, p_kod text default null) returns integer
language plpgsql security definer set search_path = '' as $$
declare s text := public.h_schranka(p_tajne); v integer;
begin
  if length(p_tajne) < 40 or p_data !~ '^[A-Za-z0-9_-]+$' or length(p_data) > 20000 then raise exception 'spatna data'; end if;
  if not exists (select 1 from public.schranky where id = s) then
    if not exists (select 1 from public.zakladaci_kod where kod = upper(trim(coalesce(p_kod, '')))) then return -2; end if;
    insert into public.schranky (id, nastaveni) values (s, p_data);
    return 1;
  end if;
  update public.schranky set nastaveni = p_data, verze = verze + 1, zmeneno = now() where id = s and verze = p_verze returning verze into v;
  return coalesce(v, -1);
end $$;

-- Majitelka: načíst všechno svoje.
create or replace function public.nacti(p_tajne text) returns json
language plpgsql security definer set search_path = '' as $$
declare s text := public.h_schranka(p_tajne);
begin
  perform public.h_uklid();
  return (select json_build_object('nastaveni', b.nastaveni, 'verze', b.verze,
    'pobyty', coalesce((select json_agg(json_build_object('id', p.id, 'data', p.data, 'verze', p.verze)) from public.pobyty p where p.schranka = s), '[]'::json),
    'zasilky', coalesce((select json_agg(json_build_object('id', z.id, 'pobyt', z.pobyt, 'data', z.data) order by z.id) from public.zasilky z where z.schranka = s), '[]'::json))
    from public.schranky b where b.id = s);
end $$;

-- Majitelka: uložit pobyt. Vrací novou verzi, -1 = mezitím ho změnilo jiné zařízení.
create or replace function public.uloz_pobyt(p_tajne text, p_id text, p_data text, p_verze integer, p_smazat date) returns integer
language plpgsql security definer set search_path = '' as $$
declare s text := public.h_schranka(p_tajne); v integer;
begin
  if not exists (select 1 from public.schranky where id = s) then return -2; end if;
  if p_id !~ '^[A-Za-z0-9_-]{8,20}$' or p_data !~ '^[A-Za-z0-9_-]+$' or length(p_data) > 60000 or p_smazat < current_date or p_smazat > current_date + 900 then raise exception 'spatna data'; end if;
  if p_verze = 0 then
    if (select count(*) from public.pobyty where schranka = s) >= 500 then raise exception 'plno'; end if;
    insert into public.pobyty (schranka, id, data, smazat_po) values (s, p_id, p_data, p_smazat) on conflict do nothing returning verze into v;
  else
    update public.pobyty set data = p_data, verze = verze + 1, smazat_po = p_smazat where schranka = s and id = p_id and verze = p_verze returning verze into v;
  end if;
  return coalesce(v, -1);
end $$;

create or replace function public.smaz_pobyt(p_tajne text, p_id text) returns void
language sql security definer set search_path = '' as
$$ delete from public.pobyty where schranka = public.h_schranka(p_tajne) and id = p_id $$;

create or replace function public.smaz_zasilky(p_tajne text, p_ids bigint[]) returns void
language sql security definer set search_path = '' as
$$ delete from public.zasilky where schranka = public.h_schranka(p_tajne) and id = any(p_ids) $$;

-- Host: poslat zašifrované údaje k existujícímu pobytu. Číst nemůže nic.
create or replace function public.posli(p_schranka text, p_pobyt text, p_data text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_data !~ '^[A-Za-z0-9_-]+$' or length(p_data) not between 100 and 20000 then return false; end if;
  if not exists (select 1 from public.pobyty where schranka = p_schranka and id = p_pobyt and smazat_po >= current_date) then return false; end if;
  if (select count(*) from public.zasilky where schranka = p_schranka and pobyt = p_pobyt) >= 40 then return false; end if;
  insert into public.zasilky (schranka, pobyt, data) values (p_schranka, p_pobyt, p_data);
  return true;
end $$;

-- Drobný dotaz, který udržuje projekt v provozu.
create or replace function public.ziju() returns integer language sql security definer set search_path = '' as $$ select 1 from (select count(*) from public.schranky) q $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.uloz_nastaveni(text, text, integer, text), public.nacti(text), public.uloz_pobyt(text, text, text, integer, date),
  public.smaz_pobyt(text, text), public.smaz_zasilky(text, bigint[]), public.posli(text, text, text), public.ziju() to anon;

-- Každou noc smazat pobyty, od jejichž konce uplynul měsíc, i s údaji hostů.
select cron.schedule('uklid-pobytu', '15 2 * * *', 'select public.h_uklid()');

insert into public.zakladaci_kod select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)) where not exists (select 1 from public.zakladaci_kod);
select kod as "Zakládací kód, opište si ho" from public.zakladaci_kod;
