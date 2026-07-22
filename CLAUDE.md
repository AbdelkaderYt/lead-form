# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Typeform-style, multi-step lead qualification form that embeds as a modal **overlay** on the Innovative Flows WordPress site (not a standalone page). Next.js (App Router, plain JS) deployed on Vercel as `innovative-flows/lead-form-youtube`.

## Commands

```bash
npm run dev     # dev server at localhost:3000
npm run build   # production build (also run before considering a change done)
npm run lint    # eslint (eslint-config-next core-web-vitals)
npm run start   # serve the production build
```

No test suite exists. There is no `next.config.mjs` customization beyond the default.

## Architecture

The app serves three independent surfaces that only communicate via `postMessage` — this split exists because the form must run inside an `<iframe>` embedded in a WordPress page Claude does not control:

1. **`public/embed.js`** — a vanilla-JS (no build step) snippet WordPress loads directly via `<script src=".../embed.js" defer>`. It watches for clicks on any `.lead-form-trigger` element, then builds a fixed-position backdrop + iframe pointing at this deployment's `/form` route. It also listens for `postMessage` events from the iframe (`close`, `redirect`) to close the overlay or navigate `window.top`. Edit this file directly — it is served as a static asset, not bundled through Next.js.

2. **`app/form/page.js` + `components/LeadForm.jsx`** — the actual form, meant to be loaded inside that iframe (also viewable directly at `/form` for testing). `LeadForm.jsx` is a single client component holding all wizard state (`step`, `data`, `status`, `errors`) rather than being split per-step — the steps are simple enough that one file stays readable and it avoids prop-drilling. It calls `postToParent()` (a thin `window.parent.postMessage` wrapper) to tell the embed script to close or redirect, and posts the final payload to `/api/submit`.

3. **`app/api/submit/route.js`** — the only place that talks to the n8n webhook. The client never calls the webhook directly (avoids exposing the URL and sidesteps CORS); it re-validates required fields server-side before forwarding. Webhook URL comes from `LEAD_FORM_WEBHOOK_URL`; the route returns a 500 if it's unset.

**`app/page.js`** is a demo/test harness only — it loads `embed.js` and renders a `.lead-form-trigger` button so the overlay flow can be exercised without touching WordPress.

### The disqualification branch

Picking "Under $500" on the budget step is a hard business rule: `LeadForm.jsx` short-circuits to a disqualified screen and fires a `redirect` postMessage; `embed.js` reacts by setting `window.top.location.href` to the YouTube channel — this actually navigates the *host* WordPress page away, not just the iframe. Any change to budget tiers or the disqualification threshold needs to stay in sync between the option list in `LeadForm.jsx` and this branch.

## Environment variables

- `LEAD_FORM_WEBHOOK_URL` — n8n webhook endpoint. Set via `vercel env` (already configured for Production/Preview on the linked project). Local dev: copy `.env.local.example` to `.env.local`.
- The current webhook is an n8n **test** URL (`/webhook-test/...`), which only fires while that workflow is open and listening in the n8n editor. Going live requires activating the workflow and swapping in the `/webhook/...` production URL.

## Deployment

Linked via Vercel CLI (not GitHub-connected — no auto-deploy on push). Ship changes with:

```bash
vercel deploy --prod --yes
```

## Vercel / Next.js version notes

`AGENTS.md` in this repo flags that the installed Next.js version may differ from training-data assumptions. Check `node_modules/next/dist/docs/` for anything version-specific before relying on remembered Next.js APIs.
