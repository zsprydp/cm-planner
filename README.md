# CM Planner

A Charlotte Mason homeschool planning application built with Next.js 14, Supabase, Stripe, and Claude AI.

## Features

### Free Tier
- 1 child profile
- Schedule generator (Charlotte Mason-style daily schedules)

### Pro Tier ($9/month)
- Unlimited children
- Habit tracking with streaks
- Book management and progress tracking
- AI-powered narration question generation
- AI-powered copywork passage generation
- PDF export for schedules, narrations, and copywork

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Payments**: Stripe Subscriptions
- **AI**: Claude API (Anthropic)
- **Validation**: Zod
- **Forms**: React Hook Form
- **PDF Generation**: jsPDF

## Local Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account
- Anthropic API key

### 1. Clone and Install

```bash
git clone <your-repo>
cd cm-planner
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_PRICE_ID=price_xxx

# Claude API
ANTHROPIC_API_KEY=sk-ant-xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Copy the contents of `supabase/migrations/001_initial_schema.sql`
4. Paste and run the SQL to create tables and RLS policies

### 4. Stripe Setup

#### Create Product and Price

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Products** → **Add Product**
3. Create a product:
   - Name: "CM Planner Pro"
   - Price: $9.00/month (recurring)
4. Copy the **Price ID** (starts with `price_`) to your `.env.local`

#### Configure Webhook

1. Go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. For local development, use Stripe CLI (see below)
4. For production: `https://your-domain.com/api/webhooks/stripe`
5. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
6. Copy the **Webhook signing secret** to `STRIPE_WEBHOOK_SECRET`

#### Local Webhook Testing with Stripe CLI

```bash
# Install Stripe CLI
# macOS: brew install stripe/stripe-cli/stripe
# Windows: scoop install stripe

# Login to Stripe
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Copy the webhook signing secret displayed
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all environment variables
4. Deploy

### Environment Variables for Production

Update these for production:
- `NEXT_PUBLIC_APP_URL` → your production URL
- `STRIPE_SECRET_KEY` → live key (starts with `sk_live_`)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` → live key (starts with `pk_live_`)
- `STRIPE_PRICE_ID` → production price ID
- Configure production webhook in Stripe dashboard

## Project Structure

```
cm-planner/
├── app/
│   ├── (auth)/           # Login/signup pages
│   ├── (marketing)/      # Landing page
│   ├── dashboard/        # Protected dashboard routes
│   │   ├── schedule/
│   │   ├── habits/
│   │   ├── books/
│   │   ├── narration/
│   │   ├── copywork/
│   │   └── settings/
│   ├── api/webhooks/     # Stripe webhook
│   └── layout.tsx
├── actions/              # Server actions
├── components/           # React components
│   └── ui/              # Reusable UI components
├── lib/                  # Utilities
│   ├── supabase/        # Supabase clients
│   ├── stripe.ts
│   ├── claude.ts
│   ├── pdf.ts
│   └── utils.ts
├── types/               # TypeScript types
└── supabase/
    └── migrations/      # SQL migrations
```

## Business Logic

### Free vs Paid Features

| Feature | Free | Pro |
|---------|------|-----|
| Children | 1 | Unlimited |
| Schedule Generator | Yes | Yes |
| Habit Tracking | No | Yes |
| Book Management | No | Yes |
| AI Narration | No | Yes |
| AI Copywork | No | Yes |
| PDF Export | No | Yes |

### Subscription Flow

1. User clicks "Upgrade" → Stripe Checkout
2. After payment → Webhook updates `profiles.subscription_status`
3. App checks `subscription_status === 'active'` for Pro features
4. User can manage subscription via Stripe Billing Portal

## Database Schema

### Tables

- **profiles**: User profiles with Stripe subscription info
- **children**: Child profiles per user
- **habits**: Habits to track per child
- **habit_logs**: Daily habit completion logs
- **books**: Books being read per child
- **schedules**: Generated daily schedules
- **narrations**: AI-generated narration exercises
- **copywork**: AI-generated copywork passages

All tables have Row Level Security (RLS) policies ensuring users can only access their own data.

## API Keys Security

- Never commit `.env.local` to version control
- Use environment variables in production
- Supabase anon key is safe for client-side (RLS protects data)
- Service role key is server-only (used in webhooks)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes
4. Submit a pull request

## License

MIT
