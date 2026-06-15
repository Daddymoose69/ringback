This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Environment Variables

Add these to Vercel: **Project → Settings → Environment Variables**

| Variable | Required | Description |
|---|---|---|
| `SUPABASE_URL` | Yes | From Supabase project Settings → API |
| `SUPABASE_SERVICE_KEY` | Yes | Service role key (never expose to client) |
| `RESEND_API_KEY` | No | From resend.com — email confirmation skipped if absent |
| `FROM_EMAIL` | No | Sender address, e.g. `hello@ringback.io`. Falls back to `onboarding@resend.dev` |
| `ADMIN_PASSWORD` | Yes | Plaintext password for `/admin` HTTP Basic Auth |
| `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | No | Formspree form ID for contact page — omit to use mailto fallback |

### Supabase setup

Run this SQL in Supabase SQL Editor to create the waitlist table:

```sql
create table waitlist_signups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null unique,
  phone       text not null,
  ip_hash     text,
  created_at  timestamptz not null default now()
);
create index on waitlist_signups (created_at desc);
```
