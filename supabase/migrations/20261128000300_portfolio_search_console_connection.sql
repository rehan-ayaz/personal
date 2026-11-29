begin;

create table public.portfolio_search_console_connection (
  singleton boolean primary key default true check (singleton),
  encrypted_token text not null check (length(encrypted_token) between 20 and 8192)
);

alter table public.portfolio_search_console_connection enable row level security;
revoke all on public.portfolio_search_console_connection from public, anon, authenticated, service_role;
grant select, insert, update on public.portfolio_search_console_connection to service_role;

commit;
