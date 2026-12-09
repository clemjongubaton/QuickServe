# React + Vite

## Store fonts

In the owner dashboard under Store Details & Appearance, choose an existing font or select Google Fonts and enter the exact family name from https://fonts.google.com/. Store name and description fonts and colors can be configured independently. The preview shows the selected fonts; wait for them to load before saving. Google Fonts requires an internet connection and sends requests to Google for visitors viewing a menu that uses one.

Select part of the store name and use Bold or Italic to toggle that style. Existing store names remain bold until their formatting is changed.

Store colors apply to the customer menu and its previews, not the owner dashboard interface.
The selected category and highlight "All" use the store name font color against the primary color.

The logo shape can be set to circle, rounded square, original shape, or square, circle, and rounded square fit. The non-fit options show the full image; fit fills the chosen frame and may crop it. Logo size controls the frame or maximum image dimensions. Run `supabase-schema.sql` in the Supabase SQL Editor to add the appearance settings to existing databases before saving them.

Under Store Details & Appearance, Sold-out Product Display controls whether unavailable products appear after available products or remain in their saved order. This changes only the customer-facing display; the saved product order stays unchanged. The default is Move to the Bottom.

Store and product descriptions support line breaks, bold, italic, and bullet lists. Select text and use the formatting buttons, or type `**bold**`, `_italic_`, and `- ` at the start of a bullet line. The preview shows how the description will appear in the customer menu.

In Store Details & Appearance, enable Allergen Information and customize its title and disclaimer for the bottom of the customer menu. The setting is off by default. Run `supabase-schema.sql` in the Supabase SQL Editor to add the store settings before saving.

Under Store Details & Appearance, optionally enable Order via Messenger and enter the store's Facebook Page link in the form `https://m.me/YourPage`. Customers can select available items, copy their order summary, and paste it into the Page's Messenger chat. The total is an estimate; the owner confirms the order, availability, delivery or pickup, and payment in chat. No order is sent or saved by QuickServe. If copying fails, customers can press and hold the summary, select all, and copy it manually. Run `supabase-schema.sql` in the Supabase SQL Editor before saving these settings on an existing database.

In Store Details & Appearance, download the store menu QR code as a PNG. It uses the saved URL, not unsaved edits; if the business type, locale, or URL changes, download a new code. Generate printable codes from the published site rather than localhost.

## Admin access

Run `supabase-schema.sql` in the Supabase SQL Editor to add admin access controls and menu validity dates. Create the admin account in Supabase Authentication, then add its user ID to the private admin allow-list from the SQL Editor:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = lower('admin@example.com')
on conflict (user_id) do nothing;
```

Deploy the protected owner-creation function with `supabase functions deploy admin-create-owner`. Sign in at `/admin/login`; from Admin Access, use **Register Store** to create owner accounts and store profiles. Store URLs are unique by business type, locale, and slug, so the same locale and slug can be used under different business types. The owner login only provides a contact link for new registrations. A blank start or end date means no limit on that side, but the store must still be active. Public store and menu queries are restricted by the active flag and date range through row-level security.

To remove admin access, delete the matching row from `public.admin_users` in the SQL Editor.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
