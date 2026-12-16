# Next.js starter

Next.js App Router, TypeScript, Tailwind CSS v4 and Stripe Checkout.

## Run it

```bash
npm install
cp .env.example .env.local   # add your Stripe test key
npm run dev
```

## Where things are

| Path | What it is |
| --- | --- |
| `lib/site.ts` | All copy, FAQs and prices. Replace everything in `[brackets]`. |
| `app/page.tsx` | Landing page |
| `app/start` | Details, options and review steps |
| `app/start/actions.ts` | Server action that creates the Stripe Checkout session |
| `app/order/[id]` | Order page, read live from Stripe |
| `app/status` | Order lookup |
| `app/globals.css` | Colour tokens |

## Before launch

- Replace the placeholder copy and prices.
- Add privacy, refund and contact pages.
- Set `SITE_URL` to your deployed address.
- Fulfil orders from a Stripe webhook (`checkout.session.completed`), not from the order page,
  because customers may close the tab before they return.
