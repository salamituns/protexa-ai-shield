# Protexa AI Shield Deployment Guide

This guide explains how to deploy the Protexa AI Shield application and marketing website to separate domains using Vercel.

## Domain Setup

- **App Domain**: `app.protexa.io` (main application)
- **Marketing Domain**: `protexa.io` (marketing website)

## Project Structure

```
protexa-ai-shield/
├── src/
│   ├── main.tsx              # App entry point
│   ├── marketing.tsx         # Marketing entry point
│   └── pages/
│       ├── MarketingHome.tsx
│       ├── MarketingFeatures.tsx
│       ├── MarketingPricing.tsx
│       ├── MarketingAbout.tsx
│       └── MarketingContact.tsx
├── vercel.json              # App deployment config
├── vercel.marketing.json    # Marketing deployment config
├── vite.marketing.config.ts # Marketing build config
└── index.marketing.html     # Marketing HTML template
```

## Deployment Steps

### 1. App Deployment (app.protexa.io)

1. **Connect to Vercel:**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository: `protexa-ai-shield`
   - Select the main branch

2. **Configure App Project:**
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
   - **Root Directory**: Leave empty (uses project root)

3. **Domain Configuration:**
   - After deployment, go to Project Settings → Domains
   - Add custom domain: `app.protexa.io`
   - Configure DNS records as instructed by Vercel

### 2. Marketing Deployment (protexa.io)

1. **Create Separate Vercel Project:**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import the same GitHub repository: `protexa-ai-shield`
   - Select the main branch

2. **Configure Marketing Project:**
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build:marketing`
   - **Output Directory**: `dist-marketing`
   - **Install Command**: `npm install`
   - **Root Directory**: Leave empty (uses project root)

3. **Domain Configuration:**
   - After deployment, go to Project Settings → Domains
   - Add custom domain: `protexa.io`
   - Configure DNS records as instructed by Vercel

## Build Commands

### App Build
```bash
npm run build
```

### Marketing Build
```bash
npm run build:marketing
```

### Development
```bash
# App development
npm run dev

# Marketing development
npm run dev:marketing
```

## Environment Variables

### App Environment Variables
Set these in the Vercel dashboard for the app project:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- Any other app-specific variables

### Marketing Environment Variables
Set these in the Vercel dashboard for the marketing project:
- `VITE_APP_URL=https://app.protexa.io`
- Any other marketing-specific variables

## Routing Configuration

### App Routes (app.protexa.io)
- `/` - Dashboard
- `/auth` - Authentication
- `/risk-assessments` - Risk Assessments
- `/evidence-management` - Evidence Management
- `/reports` - Reports
- `/tasks` - Tasks
- `/audit-logs` - Audit Logs
- `/settings` - Settings
- `/user-management` - User Management

### Marketing Routes (protexa.io)
- `/` - Homepage
- `/features` - Features
- `/pricing` - Pricing
- `/about` - About
- `/contact` - Contact

## Cross-Domain Navigation

The marketing website includes links to the app:
- "Sign In" buttons → `https://app.protexa.io/auth`
- "Start Free Trial" buttons → `https://app.protexa.io/auth?mode=signup`

## Vercel Configuration Files

### vercel.json (App)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/marketing/(.*)",
      "destination": "/marketing/$1"
    }
  ],
  "redirects": [
    {
      "source": "/",
      "destination": "/marketing",
      "permanent": false
    }
  ]
}
```

### vercel.marketing.json (Marketing)
```json
{
  "buildCommand": "npm run build:marketing",
  "outputDirectory": "dist-marketing",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## Testing

### Local Testing
```bash
# Test app
npm run dev

# Test marketing
npm run dev:marketing
```

### Production Testing
1. Deploy both projects to Vercel
2. Test navigation between domains
3. Verify all links work correctly
4. Test responsive design on both sites

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check that all dependencies are installed
   - Verify build commands are correct
   - Check for TypeScript errors

2. **Routing Issues**
   - Ensure SPA routing is configured correctly
   - Check that all routes are defined

3. **Cross-Domain Issues**
   - Verify domain URLs are correct
   - Check CORS settings if needed

### Support

For deployment issues, check:
- Vercel deployment logs
- Build output for errors
- Network tab for failed requests
