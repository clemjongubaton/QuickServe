# React + Vite

## Store visit analytics

Production builds load Google Tag Manager container `GTM-PPPJ2MMC`. When an active
customer store and its menu load successfully, the app pushes a `store_page_view`
event to the data layer. The `store_page_location` variable contains the origin
and store path, without query parameters. Development mode does not send events.

In GTM, create a Data Layer Variable named `store_page_location` and a Custom Event
trigger for `store_page_view`. Create a Google tag for GA4 measurement ID
`G-0EY7L4PRSD`, set `send_page_view` to `false` in its configuration settings,
and configure it to fire before a GA4 Event tag using tag sequencing. Configure
that event tag with event name `page_view`, event parameter `page_location` set to
the data layer variable, and the custom event trigger. Publish the container.
Disable GA4 enhanced measurement's history-based page changes and any other
automatic page-view tags to prevent duplicate counts. Verify initial visits and
store-to-store navigation with GTM Preview and GA4 DebugView.

GA4 reports page views by store path; users and sessions are estimates and may be
affected by browser settings and ad blockers. This integration does not provide a
consent banner or set consent mode. Configure consent and a privacy notice as
appropriate before publishing analytics tags.

## Store fonts

In the owner dashboard under Store Details & Appearance, choose an existing font or select Google Fonts and enter the exact family name from https://fonts.google.com/. Store name and description fonts and colors can be configured independently. The preview shows the selected fonts; wait for them to load before saving. Google Fonts requires an internet connection and sends requests to Google for visitors viewing a menu that uses one.

Select part of the store name and use Bold or Italic to toggle that style. Existing store names remain bold until their formatting is changed.

Store names support accented letters and other special characters, such as `Café` or `Niño`. The store URL is separate and uses lowercase letters, numbers, and hyphens.

Store colors apply to the customer menu and its previews, not the owner dashboard interface.
The selected category and highlight "All" use the store name font color against the primary color.

The logo shape can be set to circle, rounded square, original shape, or square, circle, and rounded square fit. The non-fit options show the full image; fit fills the chosen frame and may crop it. Logo size controls the frame or maximum image dimensions. Run `supabase-schema.sql` in the Supabase SQL Editor to add the appearance settings to existing databases before saving them.

In Store Details & Appearance, independently show or hide the store name and logo, and place the logo above or below the name. The logo URL is optional; when the logo is shown without a URL, a default icon appears. A hidden store name remains available to screen readers. Run `supabase-schema.sql` before saving these settings on an existing database.

Under Categories, choose an image for each category from the searchable presets or enter a publicly accessible image URL, then save the categories. The category image is used when a menu item has no image of its own. For items with multiple categories, the first selected category with an image is used. Existing stores without category images can still save unrelated profile changes, but must choose images before saving category changes.

Under Menu Items, use Menu List to browse and manage items, and Add Item to open the form. Editing an item opens that same form; switching between the two views keeps the current draft until it is saved or cancelled.

Menu List shows the saved order. Drag an item's handle to reorder visible items, including when filters are active. With a keyboard, focus the handle, press Space, use the arrow keys, then press Space to drop. The customer menu groups items by category and may move sold-out items to the bottom, depending on the store setting.

The item form previews its image and orientation. If no item image is provided, the preview uses the saved category default, or a placeholder when none is set.

Menu items can optionally have variants such as Family or Barkada, each with a name and price. Add, edit, or remove variants in the item form; items without variants keep their single price. Customers see all variant prices, and when Messenger ordering is enabled they choose a variant before adding it. Different variants have separate quantities in the order summary. Run `supabase-schema.sql` in the Supabase SQL Editor **before saving any menu changes** with this version, including changes to existing items.

Under Store Details & Appearance, Sold-out Product Display controls whether unavailable products appear after available products or remain in their saved order. This changes only the customer-facing display; the saved product order stays unchanged. The default is Move to the Bottom.

Store and product descriptions support line breaks, bold, italic, and bullet lists. Select text and use the formatting buttons, or type `**bold**`, `_italic_`, and `- ` at the start of a bullet line. The preview shows how the description will appear in the customer menu.

In Store Details & Appearance, enable Allergen Information and customize its title and disclaimer for the bottom of the customer menu. The setting is off by default. Run `supabase-schema.sql` in the Supabase SQL Editor to add the store settings before saving.

Under Store Details & Appearance, optionally enable Order via Messenger and enter the store's Facebook Page link in the form `https://m.me/YourPage`. Send to Messenger copies the customer's order, shows a confirmation, and opens the chat in a new tab after a short delay; the customer pastes and sends it there. The total is an estimate; the owner confirms the order, availability, delivery or pickup, and payment in chat. No order is sent or saved by QuickServe. If copying fails, customers can select and copy the summary manually and find the store in Messenger. If the tab is blocked, they can allow pop-ups and retry. Run `supabase-schema.sql` in the Supabase SQL Editor before saving these settings on an existing database.

In Store Details & Appearance, download the store menu QR code as a PNG. It uses the saved URL, not unsaved edits; if the business type, locale, or URL changes, download a new code. Generate printable codes from the published site rather than localhost.

## Image uploads

Owners can upload item images and logos instead of pasting a URL. The browser resizes them (512px for items and logos) and converts them to WebP before uploading to the public `store-images` Supabase Storage bucket, which keeps files small and menus fast. Each owner can only write to their own folder. Run `supabase-schema.sql` in the Supabase SQL Editor to create the bucket and policies. After a successful save, uploaded images that are no longer used by any menu item, logo, or category image are deleted from the bucket (best effort). Images from external links are never touched.

## Admin access

Run `supabase-schema.sql` in the Supabase SQL Editor to add admin access controls and menu validity dates. Create the admin account in Supabase Authentication, then add its user ID to the private admin allow-list from the SQL Editor:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = lower('admin@example.com')
on conflict (user_id) do nothing;
```

Deploy the protected owner-creation function with `supabase functions deploy admin-create-owner`. Sign in at `/admin/login`; from Admin Access, use **Register Store** to create owner accounts and store profiles. Store URLs are unique by business type, locale, and slug, so the same locale and slug can be used under different business types. The owner login only provides a contact link for new registrations. A blank start or end date means no limit on that side, but the store must still be active. Public store and menu queries are restricted by the active flag and date range through row-level security.

Deploy `supabase functions deploy admin-update-owner-password` to enable **Update password** in Admin Access. The function verifies the signed-in admin against the private allow-list and only updates a store's assigned owner; it never exposes the service-role key to the browser. The new password must have at least 8 characters and satisfy the project's Supabase password policy. The owner dashboard has no password-change control, but signed-in users can still change their own passwords through Supabase Auth directly; this feature does not enforce an admin-only password-change policy at the authentication layer.

To remove admin access, delete the matching row from `public.admin_users` in the SQL Editor.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
