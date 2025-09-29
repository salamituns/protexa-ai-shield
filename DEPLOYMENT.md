# Protexa AI Shield Deployment Guide

This guide covers deploying both the main application and marketing website as separate Vercel projects.

## 🏗️ Project Structure

```
protexa-ai-shield/
├── app/                    # Main Application (app.protexa.io)
│   ├── src/               # React app source code
│   ├── public/            # Static assets
│   ├── supabase/          # Backend functions and database
│   ├── package.json       # App dependencies
│   ├── vite.config.ts     # App build configuration
│   └── vercel.json        # App deployment config
│
├── site/                  # Marketing Website (protexa.io)
│   ├── src/               # Marketing site source code
│   ├── public/            # Static assets
│   ├── package.json       # Site dependencies
│   ├── vite.config.ts     # Site build configuration
│   └── vercel.json        # Site deployment config
│
└── README.md              # This file
```

## 🚀 Deployment Steps

### Step 1: Deploy Main Application (app.protexa.io)

1. **Go to Vercel Dashboard:**
   - Visit [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "New Project"

2. **Import Repository:**
   - Connect your GitHub account
   - Select `protexa-ai-shield` repository
   - Choose the main branch

3. **Configure App Project:**
   - **Project Name**: `protexa-app`
   - **Root Directory**: `app`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Deploy:**
   - Click "Deploy"
   - Wait for deployment to complete

5. **Add Custom Domain:**
   - Go to Project Settings → Domains
   - Add `app.protexa.io`
   - Follow Vercel's DNS instructions

### Step 2: Deploy Marketing Website (protexa.io)

1. **Create Second Project:**
   - Go back to Vercel Dashboard
   - Click "New Project" again
   - Select the same `protexa-ai-shield` repository

2. **Configure Marketing Project:**
   - **Project Name**: `protexa-marketing`
   - **Root Directory**: `site`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

3. **Deploy:**
   - Click "Deploy"
   - Wait for deployment to complete

4. **Add Custom Domain:**
   - Go to Project Settings → Domains
   - Add `protexa.io`
   - Follow Vercel's DNS instructions

## 🌐 DNS Configuration

Configure your DNS provider (where you bought the `protexa.io` domain) with these records:

### Option 1: A Records
```
Type: A
Name: app
Value: [Vercel IP from app project]

Type: A  
Name: @
Value: [Vercel IP from marketing project]
```

### Option 2: CNAME Records (Recommended)
```
Type: CNAME
Name: app
Value: [app project Vercel URL]

Type: CNAME
Name: @
Value: [marketing project Vercel URL]
```

## 🔧 Local Development

### App Development
```bash
cd app
npm install
npm run dev
# Opens: http://localhost:8080/
```

### Marketing Development
```bash
cd site
npm install
npm run dev
# Opens: http://localhost:3000/
```

## 📦 Build Commands

### App Build
```bash
cd app
npm run build
# Output: app/dist/
```

### Marketing Build
```bash
cd site
npm run build
# Output: site/dist/
```

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures:**
   - Check the Vercel build logs for specific errors
   - Ensure all dependencies are installed
   - Verify TypeScript compilation

2. **Domain Issues:**
   - Ensure DNS records are correctly configured
   - Wait for DNS propagation (5-15 minutes)
   - Check Vercel domain configuration

3. **Routing Issues:**
   - Verify `vercel.json` files are correct
   - Check that SPA routing is properly configured

### Vercel Configuration Files

**App (`app/vercel.json`):**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**Marketing (`site/vercel.json`):**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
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

## ✅ Verification

After deployment, verify both applications work correctly:

1. **App**: `https://app.protexa.io` → Should show main application dashboard
2. **Marketing**: `https://protexa.io` → Should show marketing website

## 🔄 Updates

When you push changes to the repository:

1. **App changes** → Automatically deploys to `app.protexa.io`
2. **Marketing changes** → Automatically deploys to `protexa.io`

Both projects will automatically rebuild and deploy when you push to the main branch.

## 📞 Support

If you encounter issues:

1. Check Vercel build logs
2. Verify DNS configuration
3. Test locally first
4. Contact support if needed

---

**Deployment completed successfully! 🎉**