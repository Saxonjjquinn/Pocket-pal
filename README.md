# Pocket Pal

A support app for couples where one or both partners have ADHD. It gives the partner a private place to vent by text or voice, and guided replies that help separate the ADHD symptom from the person. It also invites both partners to look at their own part.

## Plan

1. **Clickable mockup** (`mockup/index.html`): the main screens with sample data.
2. **Working version one**: accounts, onboarding for you and your partner, the AI talk space with saved insights, and voice notes with transcription.
3. **Couples features**: invite your partner, separate private spaces, sharing chosen insights, and sending "Dates".
4. **Subscriptions and launch**: a free tier and a paid couples plan through Stripe, then deploy.

Proposed stack: Next.js, Supabase (auth, database, voice-note storage), the Claude API, Stripe, and Vercel.

## Run it yourself

You need three free accounts: [Supabase](https://supabase.com), [Anthropic](https://console.anthropic.com) and [Vercel](https://vercel.com).

1. **Supabase.** Create a project. In **SQL Editor**, paste and run each file in `supabase/migrations/` in order (`0001_init.sql`, `0002_couples.sql`, then `0003_partner_treatment.sql`). In **Project Settings > API**, copy the Project URL and the `anon` public key.
2. **Anthropic.** In the Console, create an API key and add some credit under Billing.
3. **Vercel.** Import this GitHub repo as a new project. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `ANTHROPIC_API_KEY`, then deploy. Optional: `ELEVENLABS_API_KEY` (and `ELEVENLABS_VOICE_ID`) for a natural voice on Listen; without it, Listen uses the device voice.
4. **Back in Supabase**, go to **Authentication > URL Configuration**. Set the Site URL to your Vercel address and add `https://<your-vercel-address>/**` to the Redirect URLs (the `**` lets invite links bring your partner back to the right page).

To run locally instead: copy `.env.example` to `.env.local`, fill it in, then `npm install` and `npm run dev`. Add `http://localhost:3000/**` to the Supabase Redirect URLs too.

### How it works

- Sign in by email link (Supabase Auth). Each person's data is private to them through row level security.
- Onboarding asks about you first (your own conditions and patterns), then home life, then a few basics about your partner.
- Talk streams replies from Claude. The instructions live in `src/lib/prompt.ts`: validate first, separate the symptom from the person, gently invite your own part, keep it ADHD focused, and point to crisis lines when safety comes up.
- **Accuracy.** Replies are grounded in the Pocket Pal guide (`src/lib/knowledge.ts`): short, plain-language facts about ADHD and relationships, each tied to a trusted source (NIMH, NHS, CHADD and peer-reviewed research). The AI must stick to the guide, write simply, avoid statistics and invented claims, and say when something is outside what it knows. When it states an ADHD fact, a "Learn more" link to the source appears under the reply. To add or correct a fact, edit the guide and keep a source beside it.
- Voice uses the browser's built-in speech recognition to turn speech into text (Chrome, Edge and Safari), and "Listen" reads replies aloud. Nothing extra to pay for.
- "Save insight" keeps a reply in your Saved notebook.
- **Partner.** Create an invite link and send it to your partner. They sign in, do their own onboarding, and get their own private space. Neither of you can read the other's talks, onboarding or notebook. Only what you choose to share crosses over: a saved insight or a reply from Talk, or a **Date** (a 10-minute check-in, an appreciation swap, tackling one task together, or a note about how you're feeling). Your partner can say yes or ask for another time. Either of you can unlink.

## Scope

Pocket Pal stays focused on ADHD in relationships. It draws on published ideas about ADHD and marriage, written in its own words. It is a support tool, not therapy or a crisis service.
