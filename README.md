
<div align="center">

# 🍅 Cozy Flow

### Focus that feels cozy.

A personalized productivity workspace that makes focused work feel peaceful, rewarding, and enjoyable.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Cozy_Flow-78966B?style=for-the-badge)](https://cozyflow.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Shreyavaishya/cozyflow)
![Status](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel)
![Tests](https://img.shields.io/badge/Tests-193_Passed-success?style=flat-square)

[Explore Cozy Flow](https://cozyflow.vercel.app/) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started)

</div>

---

## Overview

Cozy Flow is a full-stack productivity SaaS application built around a simple idea: productivity should feel peaceful, not overwhelming.

It combines customizable focus timers, immersive animated environments, task management, ambient sounds, productivity analytics, and a virtual garden that grows with completed focus sessions.

Unlike traditional productivity tools, Cozy Flow emphasizes personalization, mindful focus, and consistent progress rather than pressure.

The application supports local-first usage, secure authentication, cross-device synchronization, installable PWA functionality, and a server-verified premium payment architecture.

**Live application:** https://cozyflow.vercel.app/

## Project Status

Cozy Flow is live and available to use for free.

- Core productivity features are available.
- Guest mode requires no account.
- Google sign-in enables cloud synchronization.
- Premium features and payment infrastructure have been implemented.
- Paid checkout is temporarily disabled during the free-first launch.

## Features

### 🍅 Smart Focus Timer

- Customizable focus, short break, and long break sessions.
- Flexible session durations from 1 to 180 minutes.
- Automatic session transitions and optional auto-start.
- Browser notifications and countdown in the tab title.
- Persistent timer state and interrupted session recovery.
- Synthesized alarm sounds.
- Task-linked focus sessions.

### 🎨 Personalized Workspace

- Immersive animated scenes and aesthetic environments.
- Light, dark, and system appearance modes.
- Curated color themes, including Matcha Garden, Mocha Evening, Rose Dawn, and Lavender Dream.
- Customizable typography and accent colors.
- Premium theme previews.
- Reduced-motion support.

### 🎧 Ambient Sound Mixer

Create a personalized sound environment using:

- Rain
- Forest
- Fireplace
- Brown noise
- White noise

Each sound has independent volume controls.

### 📝 Tasks and Brain Dump

- Create, organize, and complete tasks.
- Associate focus sessions with individual tasks.
- Capture thoughts and distractions using Brain Dump.
- Track exams, deadlines, and upcoming events.
- Persist productivity data locally and synchronize it across devices when signed in.

### 🌱 Focus Garden

Turn focused work into a growing virtual garden.

- Plants grow as completed focus time accumulates.
- Multiple botanical plant varieties.
- Seed, sprout, sapling, and mature growth stages.
- Collect mature plants and build a personal garden.
- Customize pots and garden backgrounds.
- Rename and favorite collected plants.
- Preserve previously earned plants.

Plant growth is derived from completed focus sessions rather than elapsed wall-clock time.

### 📊 Productivity Insights

- Total focus time and completed sessions.
- Daily and weekly productivity statistics.
- Activity heatmap.
- Consistency streaks.
- Detailed session history.
- Advanced session filters and CSV export for eligible Pro users.
- Weekly Reflection with productivity summaries.
- Shareable streak cards.
- Opt-in weekly and all-time leaderboards.

### ☁️ Authentication and Cloud Sync

- Google OAuth through Supabase Auth.
- Guest mode with local persistence.
- Account-isolated application state.
- Merge-based cloud synchronization.
- Protection against stale account synchronization.
- PostgreSQL Row-Level Security.

### 📱 Progressive Web App

- Installable on supported desktop and mobile browsers.
- Service worker and application-shell caching.
- Offline access to supported local-first functionality.
- Responsive layouts.
- Update notifications that respect active focus sessions.

### 🔗 Notion Integration

A lightweight timer-only view designed for Notion embeds or a secondary screen.

Example:

https://cozyflow.vercel.app/embed?scene=sakura&theme=dark

### 💎 Premium Architecture

Cozy Flow includes infrastructure for one-time premium purchases through Razorpay.

| Plan | Price | Access |
| --- | --- | --- |
| Monthly | ₹49 | 30 days |
| Yearly | ₹399 | 365 days |
| Lifetime | ₹799 | Lifetime |

These are one-time purchases, not automatically renewing subscriptions.

Premium capabilities include additional themes, advanced productivity insights, and garden customization.

**Paid purchases are currently disabled. End-to-end payment testing is pending before activation.**

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Animation | Framer Motion, CSS animations |
| State Management | Zustand, Local Storage |
| Routing | React Router |
| Backend | Supabase, Vercel Serverless Functions |
| Database | PostgreSQL |
| Authentication | Supabase Auth, Google OAuth |
| Database Security | Row-Level Security, PostgreSQL functions |
| Payments | Razorpay Orders API, Webhooks |
| PWA | Vite PWA Plugin, Workbox |
| Testing | Vitest, React Testing Library |
| Code Quality | TypeScript, ESLint |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## Engineering Highlights

| Metric | Result |
| --- | --- |
| Automated tests | 193 passing |
| Test files | 24 |
| TypeScript validation | Passed |
| Production build | Passed |
| Production-only npm dependency audit | 0 reported vulnerabilities |
| Lighthouse SEO | 100/100 |
| Lighthouse Best Practices | 100/100 |
| Lighthouse Accessibility | 93/100 |

Production build time improved from approximately 31 seconds to 13 seconds during the optimization and dependency upgrade process.

These results reflect the recorded development and local audit runs before launch. Actual performance may vary by device, network, and deployment.

## Architecture

```mermaid
flowchart TD
    A[React and TypeScript Frontend] --> B[Zustand State]
    B --> C[Local Storage]
    B --> D[Cloud Sync]
    A --> E[Supabase Auth]
    D --> F[Supabase PostgreSQL]
    E --> F
    A --> G[Vercel Serverless APIs]
    G --> H[Razorpay]
    H --> I[Payment Webhook]
    I --> J[Atomic Payment Function]
    G --> J
    J --> F
    A --> K[Service Worker and PWA Cache]
```

### Local-First Design

The application stores productivity data locally so users can access core functionality without creating an account.

Authenticated users can synchronize their workspace with Supabase.

### Cloud Synchronization

User settings, statistics, tasks, and other productivity data are stored in account-specific JSON documents.

Synchronization uses merge-based logic to preserve existing progress and reduce accidental data loss.

Deletion tracking helps prevent removed items from reappearing after synchronization.

### Timer Recovery

Timer state is persisted locally, allowing interrupted focus sessions to be recovered after refreshing or reopening the application.

Expired sessions require resolution before being recorded, helping prevent accidental duplicate completions.

### Payment Processing

The payment architecture uses server-controlled pricing, authenticated order creation, Razorpay signature verification, payment validation, and atomic entitlement updates.

Both browser verification and webhook processing use the same database payment function.

Payment identifiers and transaction-level locking help prevent duplicate entitlement grants.

Payment endpoints are disabled by default for the current free-first launch.

### Leaderboard

Users can voluntarily participate using a display name.

Database functions expose limited leaderboard information rather than private workspace data.

Weekly leaderboard calculations use date validation and daily focus-minute caps.

## Security

Cozy Flow incorporates several application and database security measures:

- PostgreSQL Row-Level Security.
- Account-specific data access.
- Server-only payment credentials.
- Server-controlled payment pricing.
- HMAC signature verification.
- Payment ownership and amount validation.
- Duplicate payment protection.
- Atomic payment and entitlement updates.
- Restricted database function permissions.
- Stale authentication and entitlement response protection.
- Environment-based payment availability controls.

Security-sensitive payment operations are performed on the server rather than trusted to the browser.

## Getting Started

### Prerequisites

- Node.js 24 recommended.
- npm.
- Git.
- Supabase account for authentication and cloud features.
- Razorpay test account only if developing payment functionality.

### Installation

```bash
git clone https://github.com/Shreyavaishya/cozyflow.git
cd cozyflow
npm install
npm run dev
```

Open:

http://localhost:8080

Core local-first features can be used without configuring cloud services.

## Environment Variables

Copy `.env.example` to `.env` and configure the services you intend to use.

### Supabase

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Application Configuration

```env
VITE_SITE_URL=http://localhost:8080
VITE_OWNER_NAME=Your Name
VITE_CONTACT_EMAIL=your-email@example.com
VITE_OWNER_CITY=Your City
VITE_OWNER_COUNTRY=Your Country
```

### Payment Configuration

Payments should remain disabled unless you are intentionally testing the payment integration in an isolated environment.

```env
PAYMENTS_ENABLED=false
VITE_PAYMENTS_ENABLED=false

VITE_RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=your-test-secret

SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

RAZORPAY_WEBHOOK_SECRET=your-webhook-secret
```

Never expose service-role keys, Razorpay secrets, or webhook secrets through variables prefixed with `VITE_`.

Never commit `.env` files containing real credentials.

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com/).
2. Open the SQL Editor.
3. Review and execute `supabase/schema.sql`.
4. Apply any subsequent database security migrations required by the deployment.
5. Configure the Supabase environment variables.
6. Enable Google authentication.
7. Configure the application Site URL and allowed redirect URLs.

Example development redirect URLs:

- `http://localhost:8080`
- `http://localhost:3000`

The production interface currently offers Google sign-in. Email magic-link authentication is not offered in the current UI.

## Razorpay Development

The Razorpay integration is included for future premium activation.

To develop payment functionality:

1. Create a Razorpay account and generate test-mode API keys.
2. Configure a separate testing environment.
3. Set the required server and client environment variables.
4. Enable both payment flags in that testing environment.
5. Run the application with the Vercel CLI.

```bash
npx vercel dev
```

### Webhook Configuration

Configure the following endpoint on a deployed testing environment:

```text
https://YOUR-TEST-DOMAIN/api/razorpay-webhook
```

Required event:

```text
order.paid
```

The webhook secret must match the server-side environment variable.

Use an isolated test database when validating successful purchases. Razorpay test mode does not automatically isolate Supabase data.

Do not enable production payments until end-to-end checkout, webhook delivery, entitlement activation, and failure recovery have been verified.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm test` | Run automated tests |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Validate TypeScript |
| `npx vite preview` | Preview production build |
| `npm audit --omit=dev` | Audit production dependencies |

## Project Structure

```text
cozyflow/
├── api/
│   ├── _shared.ts
│   ├── create-order.ts
│   ├── verify-payment.ts
│   └── razorpay-webhook.ts
├── public/
│   ├── icons/
│   ├── robots.txt
│   └── sitemap.xml
├── supabase/
│   └── schema.sql
├── src/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── store/
│   └── test/
├── .env.example
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── vercel.json
└── README.md
```

## Testing

The project includes 193 automated tests across 24 test files covering areas such as:

- Timer behavior and session recovery.
- Streak calculations.
- Local persistence.
- Account isolation.
- Cloud synchronization.
- Authentication-related state.
- Pro entitlement handling.
- Payment API validation.
- Webhook signature verification.
- Duplicate payment handling.
- Application rendering and routing.
- PWA update behavior.

Run the test suite:

```bash
npm test
```

Validate TypeScript and create a production build:

```bash
npx tsc --noEmit
npm run build
```

Database payment validation and duplicate-handling scenarios were also tested using rollback-protected SQL tests.

## Performance

Performance improvements implemented during development include:

- Route-level lazy loading.
- Vendor code splitting.
- Optimized Zustand subscriptions.
- Lightweight productivity charts.
- Deferred component loading.
- Reduced background animation work.
- Self-hosted fonts.
- Service worker caching.
- Dependency and build-tool optimization.

Further Lighthouse performance improvements remain part of the post-launch backlog.

## Deployment

Cozy Flow is deployed using Vercel.

To deploy your own instance:

1. Import the GitHub repository into Vercel.
2. Select the Vite framework preset.
3. Configure environment variables.
4. Set the production Site URL in Supabase.
5. Keep payment flags disabled until payment testing is complete.
6. Deploy the application.

The Vercel configuration supports client-side routing while preserving API endpoints and SEO static files.

## SEO and Legal Pages

- [robots.txt](https://cozyflow.vercel.app/robots.txt)
- [sitemap.xml](https://cozyflow.vercel.app/sitemap.xml)
- [Privacy Policy](https://cozyflow.vercel.app/privacy)
- [Terms and Conditions](https://cozyflow.vercel.app/terms)
- [Refund Policy](https://cozyflow.vercel.app/refund)
- [Contact](https://cozyflow.vercel.app/contact)

Legal pages use environment-based owner and contact information.

Review and adapt the policy wording before deploying your own instance.

## Sponsor System

Cozy Flow includes optional sponsor infrastructure for displaying sponsor cards during breaks.

Features include:

- Active sponsor management.
- Impression tracking.
- Click tracking.
- Public sponsor information.
- Aggregate engagement statistics.

Sponsors can be managed through the Supabase dashboard.

## Known Limitations

- Leaderboard statistics originate from client-synchronized productivity data and are not fully server-verified.
- Sponsor engagement metrics may be inflated by automated or repeated client requests.
- Timer recovery is local to the browser and does not provide full cross-tab coordination.
- Paid checkout remains disabled pending end-to-end testing.
- Development dependency audit findings remain under review.
- Further performance optimization is planned.
- Some cloud functionality requires an internet connection.

## Roadmap

### Completed

- [x] Customizable focus timer
- [x] Task management
- [x] Ambient sound mixer
- [x] Personalized themes and scenes
- [x] Brain Dump
- [x] Session History
- [x] Weekly Reflection
- [x] Focus Garden
- [x] Google authentication
- [x] Cloud synchronization
- [x] Premium payment architecture
- [x] PWA support
- [x] Automated testing
- [x] Production deployment
- [x] Technical SEO
- [x] Free-first launch

### Future

- [ ] Reach the first 100 users
- [ ] Collect real-world product feedback
- [ ] Complete end-to-end payment testing
- [ ] Activate premium purchases
- [ ] Further performance improvements
- [ ] Server-validated leaderboard statistics
- [ ] Custom domain

## Developer

**Shreya Vaishya**

Independent developer and creator of Cozy Flow.

[GitHub](https://github.com/Shreyavaishya) · [Live Project](https://cozyflow.vercel.app/)

---

<div align="center">

### Small steps. Meaningful progress.

Built with care for people who want productivity to feel a little more peaceful.

If you find Cozy Flow useful, consider giving this repository a ⭐.

**[Start focusing with Cozy Flow →](https://cozyflow.vercel.app/)**

</div>

