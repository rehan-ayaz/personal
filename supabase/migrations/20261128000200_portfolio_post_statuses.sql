begin;

alter table public.portfolio_content add column blog_editor_data jsonb
  check (blog_editor_data is null or (
    section = 'blogs' and jsonb_typeof(blog_editor_data) = 'array'
    and octet_length(blog_editor_data::text) <= 1500000
  ));

-- Keep the existing published-content endpoint and prevent direct writes that
-- would leave the published copy out of sync with the editor.
create policy portfolio_edit_nonblog_content on public.portfolio_content
  as restrictive for update to authenticated
  using (section <> 'blogs') with check (section <> 'blogs');

create function public.portfolio_read_posts()
returns table (section text, data jsonb, version integer)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.portfolio_is_admin() then
    raise exception 'Portfolio CMS access is required.' using errcode = '42501';
  end if;
  return query select c.section, coalesce(c.blog_editor_data, c.data), c.version
    from public.portfolio_content c where c.section = 'blogs';
end;
$$;

create function public.portfolio_save_posts(p_version integer, p_posts jsonb)
returns table (section text, data jsonb, version integer)
language plpgsql security definer set search_path = ''
as $$
declare
  published jsonb;
begin
  if not public.portfolio_is_admin() then
    raise exception 'Portfolio CMS access is required.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_posts) is distinct from 'array' then
    raise exception 'Expected a list of posts.' using errcode = '22023';
  end if;
  if jsonb_array_length(p_posts) > 200 or octet_length(p_posts::text) > 1500000 or exists (
    select 1 from jsonb_array_elements(p_posts) as item(post)
    where jsonb_typeof(post) <> 'object' or (post ? 'status' and (
      jsonb_typeof(post -> 'status') <> 'string' or post ->> 'status' not in ('Published', 'Draft', 'Pending', 'Trash')
    )) or (post ? 'previousStatus' and (
      post ->> 'status' is distinct from 'Trash' or jsonb_typeof(post -> 'previousStatus') <> 'string'
      or post ->> 'previousStatus' not in ('Published', 'Draft', 'Pending')
    ))
  ) then
    raise exception 'Invalid posts or post status.' using errcode = '22023';
  end if;
  select coalesce(jsonb_agg(post - 'status' - 'previousStatus' order by position), '[]'::jsonb)
    into published from jsonb_array_elements(p_posts) with ordinality as item(post, position)
    where coalesce(post ->> 'status', 'Published') = 'Published';

  return query update public.portfolio_content c set data = published, blog_editor_data = p_posts
    where c.section = 'blogs' and c.version = p_version
    returning c.section, c.blog_editor_data, c.version;
end;
$$;

revoke all on function public.portfolio_read_posts() from public, anon, authenticated;
revoke all on function public.portfolio_save_posts(integer, jsonb) from public, anon, authenticated;
grant execute on function public.portfolio_read_posts() to authenticated;
grant execute on function public.portfolio_save_posts(integer, jsonb) to authenticated;

commit;
