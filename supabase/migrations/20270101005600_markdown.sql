-- Markdown, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists markdown;
grant usage on schema markdown to anon, authenticated, service_role;

create table markdown.docs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  content text not null default '' check (char_length(content) <= 200000),
  -- Counts the saves. Whoever saves says which one they started from.
  revision integer not null default 1,
  is_shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index docs_owner on markdown.docs (user_id, created_at);

create table markdown.versions (
  doc uuid not null references markdown.docs on delete cascade,
  revision integer not null,
  name text not null,
  content text not null,
  saved_at timestamptz not null default now(),
  primary key (doc, revision)
);

alter table markdown.docs enable row level security;
alter table markdown.versions enable row level security;
create policy "own docs" on markdown.docs for select to authenticated using (user_id = (select auth.uid()));
create policy "own removals" on markdown.docs for delete to authenticated using (user_id = (select auth.uid()));
create policy "own versions" on markdown.versions for select to authenticated using (exists (select 1 from markdown.docs d where d.id = doc and d.user_id = (select auth.uid())));
grant select, delete on markdown.docs to authenticated;
grant select on markdown.versions to authenticated;

create function markdown.make(p_name text, p_content text) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_id uuid;
begin
  if v_user is null then raise exception 'signed out' using errcode = '42501'; end if;
  -- One at a time for each person, so that two at once can't both be the last.
  perform pg_advisory_xact_lock(hashtextextended('markdown.docs' || v_user, 0));
  if (select count(*) from markdown.docs where user_id = v_user) >= 200 then raise exception 'full' using errcode = 'P0001'; end if;
  insert into markdown.docs (user_id, name, content) values (v_user, btrim(p_name), p_content) returning id into v_id;
  insert into markdown.versions (doc, revision, name, content) values (v_id, 1, btrim(p_name), p_content);
  return v_id;
end $$;

-- What is in somebody's drawer. The first time, a page that explains itself.
create function markdown.open_drawer(p_lang text) returns setof markdown.docs language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'signed out' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('markdown.docs' || v_user, 0));
  if not exists (select 1 from markdown.docs where user_id = v_user) then
    perform markdown.make('untitled-document.md', '');
    perform markdown.make('welcome.md', case p_lang when 'ar' then '# أهلًا في ماركداون

ماركداون لغة خفيفة بتشكّل بيها الكلام العادي: عناوين وقوايم ولينكات، من غير ما ترفع إيدك من على لوحة المفاتيح.

## بتستخدمه إزاي؟

1. اكتب ماركداون في الناحية دي
2. وشوف الصفحة في الناحية التانية

### بيعمل إيه

- عناوين وفقرات ولينكات واقتباسات وكود وقوايم
- تسمّي المستند وتحفظه وترجع له بعدين
- وضع فاتح ووضع غامق على مزاجك

> ده شكل الاقتباس. ولو عايز تعرف أكتر، بص على [ورقة ماركداون السريعة](https://www.markdownguide.org/cheat-sheet/).

#### العناوين

حط علامة الشباك (#) قبل العنوان. وعدد العلامات هو درجة العنوان، ومستخدمين هنا الست درجات كلهم عشان تشوف أشكالهم.

##### القوايم

فوق عندك قايمة بأرقام وقايمة من غير.

###### قطع الكود

ينفع كود جوه السطر زي `<p>I''m inline</p>`، وينفع قطعة كاملة:

```
<main>
  <h1>This is a larger code block</h1>
</main>
```
' else '# Welcome to Markdown

Markdown is a lightweight markup language that you can use to add formatting elements to plaintext text documents.

## How to use this?

1. Write markdown in the markdown editor window
2. See the rendered markdown in the preview window

### Features

- Create headings, paragraphs, links, blockquotes, inline-code, code blocks, and lists
- Name and save the document to access again later
- Choose between Light or Dark mode depending on your preference

> This is an example of a blockquote. If you would like to learn more about markdown syntax, you can visit this [markdown cheatsheet](https://www.markdownguide.org/cheat-sheet/).

#### Headings

To create a heading, add the hash sign (#) before the heading. The number of number signs you use should correspond to the heading level. You’ll see in this guide that we’ve used all six heading levels (not necessarily in the correct way you should use headings!) to illustrate how they should look.

##### Lists

You can see examples of ordered and unordered lists above.

###### Code Blocks

This markdown editor allows for inline-code snippets, like this: `<p>I''m inline</p>`. It also allows for larger code blocks like this:

```
<main>
  <h1>This is a larger code block</h1>
</main>
```
' end);
    -- Two at the same moment would come in any order.
    update markdown.docs set created_at = created_at + interval '1 second' where user_id = v_user and name = 'welcome.md';
  end if;
  return query select * from markdown.docs where user_id = v_user order by created_at;
end $$;

-- Saves over the revision somebody started from, and no other: what was saved elsewhere meanwhile isn't lost.
create function markdown.save(p_id uuid, p_name text, p_content text, p_from integer) returns integer language plpgsql security definer set search_path = '' as $$
declare v_revision integer;
begin
  update markdown.docs set name = btrim(p_name), content = p_content, revision = revision + 1, updated_at = now()
  where id = p_id and user_id = (select auth.uid()) and revision = p_from returning revision into v_revision;
  if v_revision is null then
    if exists (select 1 from markdown.docs where id = p_id and user_id = (select auth.uid())) then raise exception 'changed' using errcode = 'P0001'; end if;
    raise exception 'gone' using errcode = 'P0001';
  end if;
  insert into markdown.versions (doc, revision, name, content) values (p_id, v_revision, btrim(p_name), p_content);
  delete from markdown.versions where doc = p_id and revision <= v_revision - 50;
  return v_revision;
end $$;

create function markdown.share(p_id uuid, p_is_shared boolean) returns void language sql security definer set search_path = '' as $$
  update markdown.docs set is_shared = p_is_shared where id = p_id and user_id = (select auth.uid())
$$;

-- A page somebody shared, for whoever has its address.
create function markdown.read_shared(p_id uuid) returns table (name text, content text, updated_at timestamptz) language sql stable security definer set search_path = '' as $$
  select d.name, d.content, d.updated_at from markdown.docs d where d.id = p_id and d.is_shared
$$;

revoke execute on all functions in schema markdown from public;
grant execute on function markdown.read_shared to anon, authenticated;
grant execute on function markdown.make, markdown.open_drawer, markdown.save, markdown.share to authenticated;
