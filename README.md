# KARMA portfolio

A minimal retro-arcade portfolio built with React, TypeScript, and Vite. Public content starts with the defaults in `src/data/portfolio.ts`; after Supabase is configured, the `/admin` editor can publish persistent updates to the site.

## Run locally

```sh
npm install
npm run dev
```

## Supabase setup for the admin panel

1. Create a Supabase project.
2. Open the project SQL editor and run [`supabase/setup.sql`](./supabase/setup.sql). It creates the content and admin tables, enables row-level security, and creates the public-read/admin-write image bucket.
3. In Supabase Authentication, create the email/password account you will use to edit the site. Copy that account's user ID.
4. In the SQL editor, add that user as an administrator (replace the UUID):

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

5. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the project URL and public anon/publishable key from Supabase.
6. Restart the Vite server, open `/admin`, and sign in. Use **Save & Publish** to update public content.

Only add the public anon/publishable key to the frontend. Never expose a Supabase service-role key. Database and Storage row-level security policies enforce that only user IDs in `portfolio_admins` can edit content or upload images.

For a deployed site, add the same two `VITE_` variables to the hosting provider's environment settings and redeploy. The admin user and Supabase project must be configured before persistent edits are available.

## Build and lint

```sh
npm run build
npm run lint
```
