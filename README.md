# B&B Website Template

A complete, self-contained website + admin dashboard for a bed & breakfast, built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4** and TypeScript.

It runs with **no external services**: data is stored in a local JSON file, images can be uploaded to disk, and auth is a signed cookie. Swap pieces for real services when you're ready (see [Going to production](#going-to-production)).

## Quick start

```bash
npm install
cp .env.example .env.local   # optional for local dev, required for production
npm run dev
```

Open http://localhost:3000. The admin dashboard is at **/admin**.

| Demo login | |
| --- | --- |
| Email | `admin@example.com` |
| Password | `admin123` |

Change it in **Admin → Settings → Account**.

On first run the app creates `data/db.json` with demo content (rooms, reservations, gallery, reviews…). Delete the `data/` folder — or use **Settings → Reset demo data** — to start over.

## Features

### Public website
- **Home**: hero with availability search, highlights, about section, featured rooms, gallery teaser, guest reviews, call-to-action
- **Rooms**: list with date/guest availability filtering
- **Room page**: photo gallery, amenities and a **booking widget** with a live price quote (weekend rates, seasonal rates, cleaning fee, tax). Booking requests are saved as *pending* reservations, and double bookings are blocked
- **Gallery**: masonry grid with category filters and a keyboard-friendly lightbox
- **Contact**: enquiry form → lands in the admin inbox
- **Colour panel** (bottom-left "Customise" button): change colours, fonts and corner radius live, pick a preset, copy the CSS. Visitors' changes are only stored in their browser; a signed-in admin can **save them as the site default**

### Admin dashboard (`/admin`, protected)
- **Dashboard**: monthly revenue & occupancy, guests in house, pending requests, arrivals/departures, latest bookings, unread messages
- **Reservations**: filter by status/date/room, search, change status inline, create/edit/delete (availability is checked automatically)
- **Calendar**: month view of every room; click a booking to open it or an empty night to create one
- **Rooms**: add/edit/delete, reorder, hide, feature on homepage, upload photos or use image URLs
- **Pricing**: nightly & weekend rates per room, seasonal adjustments (±%), cleaning fee, tax, minimum stay, currency
- **Gallery**: upload/add, caption, categorise, reorder, delete
- **Content**: hero, about section, highlights and guest reviews
- **Messages**: contact form inbox (read/unread, reply by email, delete)
- **Settings**: business details, login email/password, appearance (theme + toggle the public colour panel), reset demo data

## Theming

All colours, fonts and the corner radius are CSS variables defined in [src/lib/theme.ts](src/lib/theme.ts) and mapped to Tailwind utilities in [src/app/globals.css](src/app/globals.css):

| Utility | Variable |
| --- | --- |
| `bg-primary`, `text-primary-foreground` | `--primary`, `--primary-foreground` |
| `text-accent` | `--accent` |
| `bg-background`, `bg-surface` | `--background`, `--surface` |
| `text-foreground`, `text-muted` | `--foreground`, `--muted` |
| `border-border` | `--border` |
| `rounded-card`, `rounded-btn` | `--radius` |
| `font-heading`, `font-sans` | `--heading-font`, `--body-font` |

Use these utilities in new components and they'll follow the theme automatically. Add presets or fonts in `src/lib/theme.ts` (fonts are loaded with `next/font` in `src/app/layout.tsx`).

For a live site, turn off **"Show the Customise colour panel to visitors"** in Settings → Appearance (you'll still see it when signed in).

## Project structure

```
src/
  app/
    (site)/            public pages: home, rooms, rooms/[slug], gallery, contact
    admin/login/       login page
    admin/(panel)/     protected dashboard pages
    uploads/[file]/    serves uploaded images from data/uploads
  components/
    site/ admin/ theme/ ui/
  lib/
    db.ts              JSON file "database" (readDb / updateDb)
    seed.ts            demo content
    types.ts           data model
    actions/           server actions (public.ts, admin.ts, auth.ts)
    auth.ts            session helpers (requireAdmin)
    session-token.ts   HMAC-signed session cookie
    pricing.ts         price quotes (weekend + seasonal + fees + tax)
    theme.ts           theme tokens, presets, fonts
  proxy.ts             redirects signed-out users away from /admin
data/                  created at runtime (git-ignored): db.json + uploads/
```

## Going to production

This template is intentionally "not connected anywhere". Before going live:

1. **Set `SESSION_SECRET`** in `.env.local` / your host to a long random string.
2. **Change the admin login** in Settings → Account.
3. **Persistence**: `data/db.json` works on a single server with a persistent disk (a VPS, Docker volume, Railway/Render disk…). Vercel deployments use `/tmp` for a demo database and uploads, but that filesystem is ephemeral and changes may disappear between requests or deployments. For a durable production site, replace `readDb`/`updateDb` in `src/lib/db.ts` with a real database (Postgres, SQLite/Turso, Supabase…) and `saveUpload` in `src/lib/uploads.ts` with object storage (S3, R2, Vercel Blob…). Nothing else needs to change.
4. **Email notifications**: hook into `createBooking` / `sendMessage` in `src/lib/actions/public.ts` (e.g. Resend, Postmark) to notify yourself and guests.
5. **Payments** (optional): add a Stripe Checkout step after `createBooking`.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # run the production build
npm run lint    # ESLint
```
