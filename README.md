# Lead Qualification Form

Typeform-style multi-step lead form that embeds as an overlay on the
Innovative Flows WordPress site. Built with Next.js, deployed on Vercel.

## Development

```bash
npm run dev
```

- `http://localhost:3000` — demo page with a "Get Started" button that opens the overlay (mirrors how it'll behave on WordPress).
- `http://localhost:3000/form` — the form itself, normally only loaded inside the overlay's iframe.

## Environment variables

Copy `.env.local.example` to `.env.local` and set `LEAD_FORM_WEBHOOK_URL`
to your n8n webhook. It defaults to the test webhook if unset.

**Note:** n8n test webhook URLs (`/webhook-test/...`) only fire while the
workflow editor is open and listening. Before going live, activate the
n8n workflow and set `LEAD_FORM_WEBHOOK_URL` to the production
`/webhook/...` URL in Vercel's project environment variables.

## Embedding on WordPress

After deploying to Vercel, add this once (footer or a Custom HTML block):

```html
<script src="https://<your-vercel-domain>/embed.js" defer></script>
```

Then add the class `lead-form-trigger` to any button that should open the
form overlay, e.g.:

```html
<button class="lead-form-trigger">Get Started</button>
```

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
