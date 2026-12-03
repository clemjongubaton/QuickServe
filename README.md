# React + Vite

## Admin access

Run `supabase-schema.sql` in the Supabase SQL Editor to add admin access controls and menu validity dates. Create the admin account in Supabase Authentication, then add its user ID to the private admin allow-list from the SQL Editor:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = lower('admin@example.com')
on conflict (user_id) do nothing;
```

Deploy the protected owner-creation function with `supabase functions deploy admin-create-owner`. Sign in at `/admin/login`; from Admin Access, use **Register Store** to create owner accounts and cafe profiles. Store URLs are unique by business type, locale, and slug, so the same locale and slug can be used under different business types. The owner login only provides a contact link for new registrations. A blank start or end date means no limit on that side, but the cafe must still be active. Public cafe and menu queries are restricted by the active flag and date range through row-level security.

To remove admin access, delete the matching row from `public.admin_users` in the SQL Editor.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
