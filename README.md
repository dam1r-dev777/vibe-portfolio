# Vibe Portfolio

A personal portfolio site built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **SCSS modules**, and **Framer Motion**. It showcases selected work, outlines an approach, and includes two API-backed features: an **AI clone chat** and a **rate-limited contact form**.

## Tech stack

- **Next.js 15** (App Router, Node.js runtime for API routes)
- **React 19** + **TypeScript**
- **SCSS** — shared `_variables` / `_mixins` partials + per-component CSS modules
- **Framer Motion** — entrance animations
- **OpenAI** — powers the AI clone chat (optional; degrades gracefully)
- **Nodemailer** — contact-form email delivery (optional; logs if SMTP unset)

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. (Optional) configure environment
cp .env.example .env.local   # then edit values

# 3. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Both API features work without any env vars: the chat replies that it's
> offline, and the contact form logs submissions to the server console.

## Scripts

| Script          | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm run start` | Run the production build  |
| `npm run lint`  | Lint with `next lint`    |

## Project structure

```
src/
├─ app/
│  ├─ api/
│  │  ├─ chat/route.ts       # AI clone chat (OpenAI), rate-limited
│  │  └─ contact/route.ts    # Contact form: rate limit + validate + email
│  ├─ globals.scss           # Global styles (uses styles/_variables)
│  ├─ layout.tsx             # Root layout + metadata
│  └─ page.tsx               # Composes the page sections
├─ components/
│  ├─ Hero/                  # Hero.tsx + Hero.module.scss
│  ├─ Projects/              # Projects.tsx + Projects.module.scss
│  ├─ Approach/              # Approach.tsx + Approach.module.scss
│  ├─ AIClone/               # AIClone.tsx + AIClone.module.scss
│  └─ Contact/               # Contact.tsx + Contact.module.scss
├─ data/
│  └─ content.ts             # All site copy + project list (edit here)
├─ lib/
│  ├─ rateLimit.ts           # In-memory fixed-window limiter
│  ├─ validation.ts          # Contact payload validation
│  └─ email.ts               # Nodemailer wrapper (SMTP)
└─ styles/
   ├─ _variables.scss
   └─ _mixins.scss
```

## Editing content

All copy and the project list live in [`src/data/content.ts`](src/data/content.ts).
Add or change a project by editing the `projects` array — each entry has an
`id`, `title`, `description`, and `tech[]`.

## API routes & rate limiting

Both routes share an in-memory **fixed-window** limiter in
[`src/lib/rateLimit.ts`](src/lib/rateLimit.ts) (`checkRateLimit(key, limit, windowMs)`):

- **`POST /api/chat`** — 10 requests / minute per IP. Sends the conversation to
  OpenAI (`gpt-4o-mini`) with a system prompt describing the developer. Returns
  `429` when the limit is hit, and an "offline" reply if `OPENAI_API_KEY` is unset.
- **`POST /api/contact`** — 5 submissions / 10 minutes per IP. Validates
  `name` / `email` / `message`, returns `422` on invalid input, then emails the
  submission via Nodemailer (or logs it if SMTP is unconfigured). Returns `429`
  when rate-limited.

> **Note:** the limiter is in-memory and per-instance — ideal for a single Node
> process. On serverless/multi-instance hosting each instance keeps its own
> counter; back it with Redis (or an Upstash-style limiter) for production at
> scale. The `checkRateLimit` signature is designed to make that swap easy.

## Deployment

Deploy anywhere that runs Next.js (Vercel, a Node server, a container). The API
routes are pinned to the Node.js runtime (`export const runtime = 'nodejs'`) so
the in-memory limiter behaves predictably within an instance.
