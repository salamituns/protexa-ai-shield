# Protexa AI Shield

> **AI-powered HIPAA compliance platform that cuts audit prep time in half**

Protexa AI Shield is a comprehensive healthcare compliance solution designed to streamline HIPAA compliance processes through intelligent automation, risk assessment, and audit-ready reporting. Built for healthcare organizations who value both security and efficiency.

## 🌟 Features

### Core Application
- **AI-Powered Compliance**: Automated HIPAA compliance assessment and monitoring
- **Risk Management**: Comprehensive risk identification and mitigation strategies
- **Audit Preparation**: Streamlined audit preparation with automated documentation
- **Real-time Monitoring**: Continuous compliance monitoring and alerts
- **Secure Dashboard**: Role-based access control and secure data handling

### Marketing Website
- **Professional Landing Page**: Compelling hero section with clear value proposition
- **Feature Showcase**: Detailed overview of AI-powered compliance modules
- **Pricing Plans**: Transparent pricing for Starter, Pro, and Enterprise tiers
- **About Section**: Company mission, story, and credibility indicators
- **Contact Forms**: Lead capture and demo scheduling functionality

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating))
- npm or yarn package manager

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/protexa-ai-shield.git
cd protexa-ai-shield

# Install dependencies
npm install

# Start development servers
```

### Development

This project supports dual development environments:

**Main Application (App Dashboard):**
```bash
npm run dev
# Opens: http://localhost:8080/
# Shows: Main application dashboard with auth, compliance tools, etc.
```

**Marketing Website:**
```bash
npm run dev:marketing
# Opens: http://localhost:3000/
# Shows: Marketing website with landing page, features, pricing, etc.
```

## 🏗️ Project Structure

```
protexa-ai-shield/
├── src/
│   ├── pages/
│   │   ├── MarketingHome.tsx      # Marketing landing page
│   │   ├── MarketingFeatures.tsx  # Features showcase
│   │   ├── MarketingPricing.tsx   # Pricing plans
│   │   ├── MarketingAbout.tsx     # About section
│   │   └── MarketingContact.tsx   # Contact forms
│   ├── components/                # Reusable UI components
│   ├── hooks/                     # Custom React hooks
│   └── integrations/              # External service integrations
├── public/                        # Static assets
├── supabase/                      # Backend functions and database
├── vite.config.ts                 # Main app Vite configuration
├── vite.marketing.config.ts       # Marketing Vite configuration
├── vercel.json                    # App deployment config
├── vercel.marketing.json          # Marketing deployment config
└── DEPLOYMENT.md                  # Detailed deployment guide
```

## 🎨 Technologies

### Frontend
- **React 18** - Modern UI library with hooks and context
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality component library
- **Framer Motion** - Smooth animations and transitions
- **React Router DOM** - Client-side routing

### Backend & Database
- **Supabase** - Backend-as-a-Service with PostgreSQL
- **Supabase Auth** - User authentication and authorization
- **Supabase Functions** - Serverless edge functions
- **Row Level Security** - Database-level security policies

### Development Tools
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **Lovable Tagger** - Component tagging for AI assistance

## 🌐 Deployment

### Production Domains
- **Application**: `https://app.protexa.io` - Main dashboard and compliance tools
- **Marketing**: `https://protexa.io` - Marketing website and lead capture

### Vercel Deployment

The project is configured for dual Vercel deployments:

1. **App Project** (`app.protexa.io`):
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Framework: Vite

2. **Marketing Project** (`protexa.io`):
   - Build Command: `npm run build:marketing`
   - Output Directory: `dist-marketing`
   - Framework: Vite

### Build Commands

```bash
# Build main application
npm run build

# Build marketing website
npm run build:marketing

# Build both (for CI/CD)
npm run build && npm run build:marketing
```

## 📱 Features Overview

### AI-Powered Compliance
- Automated HIPAA compliance assessment
- Intelligent risk identification
- Real-time compliance monitoring
- Audit preparation automation

### User Experience
- Intuitive dashboard design
- Role-based access control
- Mobile-responsive interface
- Smooth animations and transitions

### Security
- End-to-end encryption
- HIPAA-compliant data handling
- Secure authentication
- Row-level security policies

## 🔧 Development Scripts

```bash
# Development
npm run dev              # Start app development server
npm run dev:marketing    # Start marketing development server

# Building
npm run build            # Build main application
npm run build:marketing  # Build marketing website

# Linting
npm run lint             # Run ESLint

# Preview
npm run preview          # Preview app build
npm run preview:marketing # Preview marketing build
```

## 📚 Documentation

- [Deployment Guide](./DEPLOYMENT.md) - Complete Vercel deployment instructions
- [AI Implementation Plan](./Docs/AI_Implementation_Plan.md) - AI features roadmap
- [Website Core](./Docs/website_core.md) - Marketing website specifications
- [AI Features](./Docs/AI_Features.md) - Detailed AI capabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

## 📞 Support

For support and questions:
- **Email**: support@protexa.io
- **Website**: https://protexa.io
- **Documentation**: See the `Docs/` directory

---

**Built with ❤️ for healthcare organizations who value both security and efficiency.**
