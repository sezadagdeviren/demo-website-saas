# 🚀 Multi-Tenant SaaS Website Engine

![Marketplace Hero](./assets/marketplace_hero.png)

A professional, enterprise-grade Multi-Tenant SaaS platform designed for automated website provisioning. Built with a modern **Monorepo** architecture, it allows users to browse templates, purchase hosting, and instantly deploy their own websites with custom domain/subdomain support.

---

## ✨ Features

- **🛡️ Advanced Multi-Tenancy:** Automated site provisioning using Traefik and Docker. No server restarts required for new sites.
- **🏗️ Shared App Architecture:** Ultra-efficient hosting where thousands of sites run on shared optimized containers while maintaining complete data isolation.
- **🛍️ Integrated Marketplace:** A sleek storefront for browsing premium templates and hosting plans.
- **📊 Professional Admin Panel:** Full control over sites, users, templates, and analytics.
- **💳 Payment Integration:** Robust checkout flow with PayTR mock integration and real-time order tracking.
- **🎨 Dynamic Customization:** Real-time visual editor for site colors, logos, banners, and typography.
- **📈 Built-in SEO:** Automatic sitemap generation, robots.txt, and optimized metadata for every tenant site.

---

## 📸 Platform Showcase

### 🛒 Marketplace & Checkout
| Template Browsing | Order Summary | Domain Selection |
| :---: | :---: | :---: |
| ![Templates](./assets/template_browsing.png) | ![Checkout 1](./assets/checkout_stage_1.png) | ![Checkout 2](./assets/checkout_stage_2.png) |

### 🛠️ Super Admin Dashboard
| Main Analytics | Site Management | User Control |
| :---: | :---: | :---: |
| ![Dashboard](./assets/admin_main_dashboard.png) | ![Sites](./assets/admin_sites_list.png) | ![Users](./assets/admin_users_list.png) |

### 🎨 Site Customization
| Visual Editor | Advanced Config |
| :---: | :---: |
| ![Customization](./assets/admin_site_customization.png) | ![Settings](./assets/admin_advanced_settings.png) |

### 📝 Tenant Experience (The Blog)
| Blog Home | Post Detail | Content Editor |
| :---: | :---: | :---: |
| ![Blog Home](./assets/tenant_blog_home.png) | ![Post Detail](./assets/tenant_post_detail.png) | ![Editor](./assets/tenant_admin_editor.png) |

---

## 🏗️ Technical Architecture

This project uses a **Monorepo** structure powered by `pnpm`, ensuring shared logic and type safety across all services.

### 🧩 Core Layers
- **`apps/api`**: Node.js (Express) backend. The "brain" of the platform handling Docker orchestration and management.
- **`apps/marketplace`**: Next.js 14 (App Router) storefront for end-users.
- **`apps/admin`**: Next.js 14 dashboard for super-admins and site owners.
- **`templates/simple-site`**: The flagship blog/editorial template, optimized for high performance and SEO.
- **`packages/*`**: Shared database schemas (Prisma), unified configurations, and UI component libraries.

### 🌐 Infrastructure
- **Reverse Proxy:** Traefik v3 handles dynamic routing based on Host headers.
- **Databases:** PostgreSQL (Relational) & MongoDB (Content/JSON storage).
- **Runtime:** Fully containerized with Docker and Docker Compose.
- **Tunneling:** Cloudflare Tunnel for secure, local-to-production ingress.

---

## 🛠️ Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js (v20+)
- pnpm (v10+)

### Setup
1. **Clone the repository:**
   ```bash
   git clone https://github.com/sezadagdeviren/demo-website-saas.git
   cd demo-website-saas
   ```

2. **Configure Environment:**
   Copy `.env.example` to `.env` and update the database/domain configurations.
   ```bash
   cp .env.example .env
   ```

3. **Install Dependencies:**
   ```bash
   pnpm install
   ```

4. **Launch the Platform:**
   ```bash
   docker-compose up -d --build
   ```

The platform will be accessible at `https://digitalcrossmarketing.com` (Ensure your local `/etc/hosts` or DNS is configured).

---

## 🛡️ Structure & Standards

The codebase follows the **7-Layer Analysis** methodology:
- **Zemin (Base):** SOLID & DRY principles applied via Monorepo.
- **Yapı (Structure):** Layered Architecture with clean separation between controllers and services.
- **Zırh (Security):** JWT Auth, NextAuth, and automated resource isolation.
- **Göz (Observability):** SEO metrics and Docker-level logging.
- **Ruh (Business):** Domain-driven design focused on the SaaS journey.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*Built with ❤️ by the Digital Cross Marketing Team.*
