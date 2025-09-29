# Protexa AI Shield

> **AI-powered HIPAA compliance platform that cuts audit prep time in half**

Protexa AI Shield is a comprehensive healthcare compliance solution designed to streamline HIPAA compliance processes through intelligent automation, risk assessment, and audit-ready reporting. Built for healthcare organizations who value both security and efficiency.

## 🏗️ Project Structure

This repository contains two separate applications:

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

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating))
- npm or yarn package manager

### Development

**Main Application (App Dashboard):**
```bash
cd app
npm install
npm run dev
# Opens: http://localhost:8080/
# Shows: Main application dashboard with auth, compliance tools, etc.
```

**Marketing Website:**
```bash
cd site
npm install
npm run dev
# Opens: http://localhost:3000/
# Shows: Marketing website with landing page, features, pricing, etc.
```

## 🌐 Deployment

### Production Domains
- **Application**: `https://app.protexa.io` - Main dashboard and compliance tools
- **Marketing**: `https://protexa.io` - Marketing website and lead capture

### Vercel Deployment

Deploy each application as a separate Vercel project:

1. **App Project** (`app.protexa.io`):
   - Connect to `/app` folder
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Framework: Vite

2. **Marketing Project** (`protexa.io`):
   - Connect to `/site` folder
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Framework: Vite

## 📱 Features

### Core Application (`/app`)
- **AI-Powered Compliance**: Automated HIPAA compliance assessment and monitoring
- **Risk Management**: Comprehensive risk identification and mitigation strategies
- **Audit Preparation**: Streamlined audit preparation with automated documentation
- **Real-time Monitoring**: Continuous compliance monitoring and alerts
- **Secure Dashboard**: Role-based access control and secure data handling

### Marketing Website (`/site`)
- **Professional Landing Page**: Compelling hero section with clear value proposition
- **Feature Showcase**: Detailed overview of AI-powered compliance modules
- **Pricing Plans**: Transparent pricing for Starter, Pro, and Enterprise tiers
- **About Section**: Company mission, story, and credibility indicators
- **Contact Forms**: Lead capture and demo scheduling functionality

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

## 🔧 Development Scripts

### App Development
```bash
cd app
npm run dev              # Start app development server
npm run build            # Build main application
npm run preview          # Preview app build
npm run lint             # Run ESLint
```

### Site Development
```bash
cd site
npm run dev              # Start marketing development server
npm run build            # Build marketing website
npm run preview          # Preview site build
npm run lint             # Run ESLint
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

## 📄 License..

This project is proprietary software. All rights reserved..

## 📞 Support

For support and questions:
- **Email**: support@protexa.io
- **Website**: https://protexa.io
- **Documentation**: See the `Docs/` directory

---

**Built with ❤️ for healthcare organizations who value both security and efficiency.**