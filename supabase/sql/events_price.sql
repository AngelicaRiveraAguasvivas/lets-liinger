-- Cost to attend in US dollars. null = not specified (e.g. imported events), 0 = free.
alter table public.events add column if not exists price numeric(10,2)
  check (price is null or (price >= 0 and price < 100000));
comment on column public.events.price is 'Cost to attend in USD. null = not specified, 0 = free.';
