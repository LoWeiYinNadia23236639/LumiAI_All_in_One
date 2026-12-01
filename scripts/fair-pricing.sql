-- Fair Pricing — rate cards + market benchmarks
-- Run once in Supabase Dashboard → SQL Editor (after marketplace-all.sql).

-- ============ 1. profiles: persistent rate card ============
-- rate_card shape:
-- {
--   "currency": "HKD",
--   "items": [{"deliverable": "short-video", "price": 1300}, ...],
--   "note": "optional scope note",
--   "updated_at": "ISO timestamp"
-- }
-- deliverable ids match advisorNext.quote.options: feed-post | short-video | story-set | long-video
alter table public.profiles add column if not exists rate_card jsonb;
alter table public.profiles add column if not exists rate_card_visibility text not null default 'public';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_rate_card_visibility_check') then
    alter table public.profiles
      add constraint profiles_rate_card_visibility_check
      check (rate_card_visibility in ('public', 'hidden'));
  end if;
end $$;

-- ============ 2. Market benchmarks from real accepted offers ============
-- Aggregate, anonymised medians by campaign niche. No individual prices exposed.
-- Views run as owner so they bypass per-row RLS on applications; only aggregates leave.
create or replace view public.rate_benchmarks as
select
  c.niche,
  count(*)::int as sample_size,
  percentile_cont(0.5) within group (order by a.offered_price)::numeric as median_price,
  min(a.offered_price)::numeric as min_price,
  max(a.offered_price)::numeric as max_price
from public.applications a
join public.campaigns c on c.id = a.campaign_id
where a.status = 'accepted'
  and a.offered_price is not null
  and a.offered_price > 0
  and c.niche is not null
  and c.niche <> ''
group by c.niche;

create or replace view public.rate_benchmark_overall as
select
  count(*)::int as sample_size,
  percentile_cont(0.5) within group (order by a.offered_price)::numeric as median_price,
  min(a.offered_price)::numeric as min_price,
  max(a.offered_price)::numeric as max_price
from public.applications a
where a.status = 'accepted'
  and a.offered_price is not null
  and a.offered_price > 0;

grant select on public.rate_benchmarks to authenticated;
grant select on public.rate_benchmark_overall to authenticated;
