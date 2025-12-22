# Multi-Tenant Demo Website SaaS Platform

A SaaS platform for creating and managing multi-tenant demo websites with various templates including e-commerce, portfolio, blog, and landing pages.

## 🗺️ Proje Yol Haritası (Roadmap)

Projenin mevcut durumu ve gelecek planları için `roadmap/` klasöründeki sıralı dökümanları takip ediniz:

1. [01 - Sistem Özeti ve Mevcut Durum](roadmap/01-SISTEM-OZETI-VE-DURUM.md)
2. [02 - Kritik Geliştirmeler](roadmap/02-KRITIK-GELISTIRMELER.md)
3. [03 - Gelişmiş Modüller](roadmap/03-GELISMIS-MODULLER.md)
4. [04 - Production ve Final Raporu](roadmap/04-FINAL-VE-PRODUCTION.md)
5. [05 - Production Geçiş Rehberi](roadmap/05-PRODUCTION-GECIS-REHBERI.md)
6. [06 - Environment (Çevre Değişkenleri) Yönetimi](roadmap/06-ENV-YONETIMI-VE-DUZENLEME.md)

## Project Structure

```
demo-website-saas/
├── apps/
│   ├── admin/         # Management panel (Next.js)
│   ├── marketplace/   # Demo site marketplace (Next.js)
│   └── api/           # Backend API (Express)
├── packages/
│   ├── ui/            # Shared UI components
│   ├── database/      # Database models and connections
│   ├── config/        # Configuration management
│   └── themes/        # Demo site themes
├── templates/         # Demo site templates
│   ├── e-commerce/    # E-commerce template
│   ├── portfolio/     # Portfolio template
│   ├── blog/          # Blog template
│   └── landing/       # Landing page template
└── docker/            # Docker configurations
```

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL (main database), MongoDB (content management)
- **Cache**: Redis
- **Search**: Elasticsearch or Algolia
- **File Storage**: AWS S3 or Cloudinary
- **Payment Processing**: Stripe, PayPal, and local PSP integrations
- **Deployment**: Vercel (frontend), Serverless (backend)
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry, LogRocket, OpenTelemetry
- **Feature Flags**: LaunchDarkly or Flagsmith

## Getting Started

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL
- Redis

### Installation

1. Clone the repository
```bash
git clone https://github.com/your-org/demo-website-saas.git
cd demo-website-saas
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

4. Start the development environment
```bash
npm run dev
```

## Development

### Workspace Setup

This project uses npm workspaces for managing the monorepo:

```bash
# Install all dependencies
npm install

# Run a script in a specific workspace
npm run dev --workspace=apps/marketplace

# Add a dependency to a workspace
npm install react --workspace=apps/admin
```

### Database Setup

1. Start PostgreSQL and MongoDB with Docker Compose
```bash
docker-compose up -d
```

2. Run migrations
```bash
npm run db:migrate
```

3. Seed the database with initial data
```bash
npm run db:seed
```

## Deployment

### Vercel Deployment

The frontend applications are deployed to Vercel:

1. Connect your GitHub repository to Vercel
2. Configure the environment variables
3. Deploy the project

### Backend Deployment

The backend API is deployed as serverless functions:

1. Configure the serverless.yml file
2. Deploy using the Serverless Framework
```bash
npm run deploy:api
```

## License

[MIT](LICENSE)
