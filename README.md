# Haven & Hearth — furniture showroom website

Catalogue site for a furniture store. **No cart or payments:** every product leads to an enquiry (form, WhatsApp, phone).
The owner edits products, photos and page text at `/admin`.

**Stack:** Next.js 15 (App Router, TypeScript) · Tailwind CSS v4 · shadcn/ui · Lucide · React Hook Form + Zod ·
Framer Motion · TanStack Table · Prisma + PostgreSQL · Vercel Blob / S3-compatible image storage · Resend (email).

## Palette (60 / 30 / 10)

| Role | Colour | Used for |
| --- | --- | --- |
| 60% base | Ink Navy `#1B2433` | Page background, header, footer, hero |
| 30% contrast | Pearl White `#F5F3EE` | Content sections, product cards, text on navy, admin |
| 10% action | Electric Coral `#FF5A4E` | Buttons, active states, badges, focus rings |

Coral always sits on navy or carries navy text (5:1 contrast). Tokens live in `src/app/globals.css`;
wrap any section in `surface-pearl` to switch it to the light palette.

## Local development

```bash
npm install
npm run db:dev        # starts a local Postgres (Prisma dev server, no Docker needed)
cp .env.example .env  # then set SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:migrate    # create tables
npm run db:seed       # admin account + sample categories, products, gallery, FAQs
npm run dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin (sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)

The seed only adds sample content when the database has no categories, so it is safe to re-run.

## What the owner can edit (`/admin`)

- **Products:** photos (drag-drop, multi-upload, reorder, alt text), price, "was" price, category, details,
  show/hide, feature on homepage.
- **Categories:** name, description, cover photo and order.
- **Gallery:** bulk-upload room photos, with captions and room filters.
- **FAQs:** questions grouped by heading.
- **Site content:** homepage banner and text, announcement bar, phone, WhatsApp, email, address, hours,
  map, About page, delivery summary.
- **Enquiries:** inbox with archive, plus one-click email, call or WhatsApp reply.
- **Password:** change it at the bottom of Site content.

## Production setup

Environment variables are documented in `.env.example`.

1. **Database:** any Postgres, such as Neon or Supabase. Set `DATABASE_URL` and drop `pgbouncer=true`
   unless you connect through a pooler. Run `npm run db:deploy`, then `npm run db:seed` once.
2. **Images:**
   - **On Vercel:** go to Storage → Create → **Blob** (public access) and connect it to the project.
     This sets `BLOB_READ_WRITE_TOKEN`, and the admin then uploads photos straight to Blob, up to 10 MB each.
   - **Elsewhere:** set `STORAGE_DRIVER=s3` plus the `S3_*` variables (Cloudflare R2 or AWS S3).
   - `local` writes to `storage/uploads` and only suits a server with a persistent disk.
3. **Email:** set `RESEND_API_KEY`, a verified `ENQUIRY_FROM_EMAIL`, and optionally `ENQUIRY_TO_EMAIL`
   (it defaults to the email in Site content). Without a key, enquiries are still saved to the admin inbox.
4. Set `SESSION_SECRET` to 32+ random characters and `NEXT_PUBLIC_SITE_URL` to the live domain.

## Project map

- `src/app/(site)/`: public pages (home, shop, product, gallery, about, FAQ, contact)
- `src/app/admin/`: admin panel; `src/middleware.ts` guards it, and every action re-checks the session
- `src/app/actions/`: server actions (auth, admin CRUD, enquiry)
- `src/lib/`: database client, queries, Zod schemas, session, storage
- `src/components/site/lightbox.tsx`: full-screen image viewer (swipe, arrow keys, zoom)
- `prisma/`: schema, migrations, seed

Sample photos are from Unsplash (free licence). Replace them with the store's own photos before launch.
