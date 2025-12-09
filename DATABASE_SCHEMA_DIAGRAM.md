# 🗄️ Database Schema Visualization

## PostgreSQL Database Schema (21 Tables)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         MULTI-TENANT SAAS DATABASE                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│      User        │
├──────────────────┤
│ id (PK)          │◄─────────┐
│ email (UNIQUE)   │          │
│ name             │          │
│ password         │          │
│ role             │          │
│ status           │          │
│ isEmailVerified  │          │
│ createdAt        │          │
│ updatedAt        │          │
└──────────────────┘          │
        │                     │
        │ 1:N                 │
        ▼                     │
┌──────────────────┐          │
│    Session       │          │
├──────────────────┤          │
│ id (PK)          │          │
│ userId (FK)      │──────────┘
│ token (UNIQUE)   │
│ expiresAt        │
│ createdAt        │
└──────────────────┘


┌──────────────────────┐
│   Organization       │
├──────────────────────┤
│ id (PK)              │◄────────────┐
│ name                 │             │
│ slug (UNIQUE)        │             │
│ schemaName (UNIQUE)  │             │
│ createdAt            │             │
│ updatedAt            │             │
└──────────────────────┘             │
        │                            │
        │ 1:N                        │
        ▼                            │
┌──────────────────────┐             │
│ OrganizationUser     │             │
├──────────────────────┤             │
│ id (PK)              │             │
│ organizationId (FK)  │─────────────┘
│ userId (FK)          │─────────────┐
│ role                 │             │
│ createdAt            │             │
│ updatedAt            │             │
└──────────────────────┘             │
                                     │
                                     ▼
                              ┌──────────────┐
                              │     User     │
                              └──────────────┘


┌──────────────────────┐
│      Template        │
├──────────────────────┤
│ id (PK)              │◄────────────┐
│ name                 │             │
│ description          │             │
│ type                 │             │
│ thumbnailUrl         │             │
│ isActive             │             │
│ createdAt            │             │
│ updatedAt            │             │
└──────────────────────┘             │
                                     │
                                     │ 1:N
                                     │
┌──────────────────────────────────┐ │
│             Site                 │ │
├──────────────────────────────────┤ │
│ id (PK)                          │ │
│ organizationId (FK)              │─┼────────┐
│ templateId (FK)                  │─┘        │
│ hostingPlanId (FK)               │──────┐   │
│ name                             │      │   │
│ slug                             │      │   │
│ environment (DEMO/PRODUCTION)    │      │   │
│ status (ACTIVE/SUSPENDED/DELETED)│      │   │
│ deploymentStatus                 │      │   │
│ deploymentUrl                    │      │   │
│ hostingType                      │      │   │
│ hostingProvider                  │      │   │
│ serverIp                         │      │   │
│ ftpHost, ftpUsername, ftpPassword│      │   │
│ dbHost, dbName, dbUsername, etc. │      │   │
│ createdAt, updatedAt             │      │   │
└──────────────────────────────────┘      │   │
        │                                 │   │
        │ 1:1                             │   │
        ▼                                 │   │
┌──────────────────────────────────┐      │   │
│    SiteConfiguration             │      │   │
├──────────────────────────────────┤      │   │
│ id (PK)                          │      │   │
│ siteId (FK, UNIQUE)              │──────┘   │
│ themeId (FK)                     │          │
│ config (JSON)                    │          │
│ brandSettings (JSON)             │          │
│ visualContent (JSON)             │          │
│ blockOrder (JSON)                │          │
│ typography (JSON)                │          │
│ globalStyles (JSON)              │          │
│ apiKeys (JSON)                   │          │
│ customCode (JSON)                │          │
│ contentData (JSON)               │          │
│ advancedStyles (JSON)            │          │
│ lastUpdatedBy                    │          │
│ createdAt, updatedAt             │          │
└──────────────────────────────────┘          │
                                              │
                                              ▼
                                    ┌──────────────────┐
                                    │  Organization    │
                                    └──────────────────┘


┌──────────────────────────────────┐
│    HostingConfiguration          │
├──────────────────────────────────┤
│ id (PK)                          │
│ siteId (FK, UNIQUE)              │──────┐
│ controlPanelUrl                  │      │
│ controlPanelUser                 │      │
│ controlPanelPass (ENCRYPTED)     │      │
│ apiToken (ENCRYPTED)             │      │
│ sslEnabled                       │      │
│ sslProvider                      │      │
│ sslExpiryDate                    │      │
│ sslAutoRenew                     │      │
│ backupEnabled                    │      │
│ backupFrequency                  │      │
│ lastBackupDate                   │      │
│ backupLocation                   │      │
│ diskQuota, diskUsed              │      │
│ bandwidthQuota, bandwidthUsed    │      │
│ phpVersion, webServer            │      │
│ customSettings (JSON)            │      │
│ lastDeployedAt, lastDeployedBy   │      │
│ createdAt, updatedAt             │      │
└──────────────────────────────────┘      │
                                          │
                                          ▼
                                    ┌──────────┐
                                    │   Site   │
                                    └──────────┘


┌──────────────────────┐
│    HostingPlan       │
├──────────────────────┤
│ id (PK)              │◄────────────┐
│ name                 │             │
│ description          │             │
│ price                │             │
│ currency (TRY)       │             │
│ features (JSON)      │             │
│ isActive             │             │
│ createdAt            │             │
│ updatedAt            │             │
└──────────────────────┘             │
                                     │ 1:N
                                     │
                              ┌──────────────┐
                              │     Site     │
                              └──────────────┘


┌──────────────────────┐
│       Domain         │
├──────────────────────┤
│ id (PK)              │
│ siteId (FK)          │──────┐
│ domain (UNIQUE)      │      │
│ status               │      │
│ isPrimary            │      │
│ dnsVerified          │      │
│ dnsRecords (JSON)    │      │
│ sslEnabled           │      │
│ sslCertificate       │      │
│ sslExpiresAt         │      │
│ providerId           │      │
│ providerData (JSON)  │      │
│ verifiedAt           │      │
│ createdAt, updatedAt │      │
└──────────────────────┘      │
                              ▼
                        ┌──────────┐
                        │   Site   │
                        └──────────┘


┌──────────────────────┐
│    Deployment        │
├──────────────────────┤
│ id (PK)              │
│ siteId (FK)          │──────┐
│ deployedBy (FK)      │──────┼───┐
│ version              │      │   │
│ status               │      │   │
│ buildLog             │      │   │
│ buildDuration        │      │   │
│ serverType           │      │   │
│ serverId             │      │   │
│ deploymentPath       │      │   │
│ deployedAt           │      │   │
│ createdAt            │      │   │
└──────────────────────┘      │   │
                              │   │
                              ▼   ▼
                        ┌──────────────┐
                        │ Site / User  │
                        └──────────────┘


┌──────────────────────────────────┐
│           Payment                │
├──────────────────────────────────┤
│ id (PK)                          │
│ organizationId (FK)              │──────┐
│ userId (FK)                      │──────┼───┐
│ siteId (FK)                      │──────┼───┼───┐
│ subscriptionId (FK)              │──────┼───┼───┼───┐
│ amount                           │      │   │   │   │
│ currency                         │      │   │   │   │
│ status                           │      │   │   │   │
│ method                           │      │   │   │   │
│ provider (PayTR/Stripe)          │      │   │   │   │
│ providerPaymentId                │      │   │   │   │
│ providerCustomerId               │      │   │   │   │
│ invoiceNumber (UNIQUE)           │      │   │   │   │
│ invoiceUrl                       │      │   │   │   │
│ description                      │      │   │   │   │
│ metadata (JSON)                  │      │   │   │   │
│ paidAt                           │      │   │   │   │
│ createdAt, updatedAt             │      │   │   │   │
└──────────────────────────────────┘      │   │   │   │
                                          ▼   ▼   ▼   ▼
                              ┌────────────────────────────┐
                              │ Org / User / Site / Sub    │
                              └────────────────────────────┘


┌──────────────────────┐
│   Subscription       │
├──────────────────────┤
│ id (PK)              │
│ organizationId (FK)  │──────┐
│ planId (FK)          │──────┼───┐
│ status               │      │   │
│ startDate            │      │   │
│ endDate              │      │   │
│ trialEndsAt          │      │   │
│ canceledAt           │      │   │
│ createdAt, updatedAt │      │   │
└──────────────────────┘      │   │
                              │   │
                              ▼   ▼
                        ┌──────────────┐
                        │  Org / Plan  │
                        └──────────────┘


┌──────────────────────┐
│        Plan          │
├──────────────────────┤
│ id (PK)              │◄────────────┐
│ name                 │             │
│ description          │             │
│ price                │             │
│ currency             │             │
│ interval             │             │
│ features (JSON)      │             │
│ isActive             │             │
│ createdAt, updatedAt │             │
└──────────────────────┘             │
                                     │ 1:N
                                     │
                              ┌──────────────┐
                              │ Subscription │
                              └──────────────┘


┌──────────────────────────────────┐
│      PaymentIntegration          │
├──────────────────────────────────┤
│ id (PK)                          │
│ organizationId (FK)              │──────┐
│ type (PAYPAL/IYZICO/PAYTR)       │      │
│ name                             │      │
│ config (JSON)                    │      │
│ isActive                         │      │
│ environment (DEMO/PRODUCTION)    │      │
│ createdAt, updatedAt             │      │
└──────────────────────────────────┘      │
                                          ▼
                                    ┌──────────────┐
                                    │ Organization │
                                    └──────────────┘


┌──────────────────────┐
│   TenantSettings     │
├──────────────────────┤
│ id (PK)              │
│ organizationId (FK)  │──────┐
│ status               │      │
│ onboardingCompleted  │      │
│ offboardingReason    │      │
│ offboardingDate      │      │
│ createdAt, updatedAt │      │
└──────────────────────┘      │
                              ▼
                        ┌──────────────┐
                        │ Organization │
                        └──────────────┘


┌──────────────────────┐
│    UsageQuota        │
├──────────────────────┤
│ id (PK)              │
│ organizationId (FK)  │──────┐
│ quotaType            │      │
│ limit                │      │
│ used                 │      │
│ resetAt              │      │
│ createdAt, updatedAt │      │
└──────────────────────┘      │
                              ▼
                        ┌──────────────┐
                        │ Organization │
                        └──────────────┘


┌──────────────────────┐
│    FeatureFlag       │
├──────────────────────┤
│ id (PK)              │
│ organizationId (FK)  │──────┐
│ name                 │      │
│ isEnabled            │      │
│ createdAt, updatedAt │      │
└──────────────────────┘      │
                              ▼
                        ┌──────────────┐
                        │ Organization │
                        └──────────────┘


┌──────────────────────┐
│     AuditLog         │
├──────────────────────┤
│ id (PK)              │
│ organizationId (FK)  │──────┐
│ userId               │      │
│ action               │      │
│ resource             │      │
│ resourceId           │      │
│ metadata (JSON)      │      │
│ createdAt            │      │
└──────────────────────┘      │
                              ▼
                        ┌──────────────┐
                        │ Organization │
                        └──────────────┘


┌──────────────────────┐
│       Theme          │
├──────────────────────┤
│ id (PK)              │◄────────────┐
│ name                 │             │
│ description          │             │
│ config (JSON)        │             │
│ isActive             │             │
│ createdAt, updatedAt │             │
└──────────────────────┘             │
                                     │ 1:N
                                     │
                          ┌──────────────────────┐
                          │ SiteConfiguration    │
                          └──────────────────────┘

```

---

## MongoDB Collections

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         MONGODB CONTENT DATABASE                            │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│     blogposts        │
├──────────────────────┤
│ _id                  │
│ siteId               │
│ title                │
│ content              │
│ author               │
│ slug                 │
│ publishedAt          │
│ tags                 │
│ featuredImage        │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘

┌──────────────────────┐
│  portfolioprojects   │
├──────────────────────┤
│ _id                  │
│ siteId               │
│ title                │
│ description          │
│ images               │
│ technologies         │
│ projectUrl           │
│ githubUrl            │
│ category             │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘

┌──────────────────────┐
│      products        │
├──────────────────────┤
│ _id                  │
│ siteId               │
│ name                 │
│ description          │
│ price                │
│ images               │
│ category             │
│ stock                │
│ sku                  │
│ isActive             │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘

┌──────────────────────┐
│       orders         │
├──────────────────────┤
│ _id                  │
│ siteId               │
│ orderNumber          │
│ customerId           │
│ items                │
│ totalAmount          │
│ status               │
│ shippingAddress      │
│ paymentMethod        │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘

┌──────────────────────┐
│        pages         │
├──────────────────────┤
│ _id                  │
│ siteId               │
│ title                │
│ slug                 │
│ content              │
│ template             │
│ isPublished          │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘

┌──────────────────────┐
│       assets         │
├──────────────────────┤
│ _id                  │
│ siteId               │
│ filename             │
│ url                  │
│ type                 │
│ size                 │
│ mimeType             │
│ uploadedBy           │
│ createdAt            │
└──────────────────────┘
```

---

## Enums

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ENUM DEFINITIONS                               │
└─────────────────────────────────────────────────────────────────────────────┘

UserRole:
  - ADMIN
  - USER
  - SUPER_ADMIN

UserStatus:
  - ACTIVE
  - SUSPENDED
  - BANNED

OrganizationRole:
  - OWNER
  - ADMIN
  - MEMBER

SiteStatus:
  - ACTIVE
  - SUSPENDED
  - DELETED

Environment:
  - DEMO
  - PRODUCTION

TemplateType:
  - ECOMMERCE
  - PORTFOLIO
  - BLOG
  - LANDING

HostingType:
  - SHARED
  - DEDICATED
  - CUSTOM

HostingProvider:
  - PLATFORM
  - CPANEL
  - PLESK
  - DIRECTADMIN
  - CUSTOM

DeploymentStatus:
  - PENDING
  - BUILDING
  - DEPLOYING
  - ACTIVE
  - FAILED
  - ROLLED_BACK

PaymentStatus:
  - PENDING
  - COMPLETED
  - FAILED
  - REFUNDED
  - CANCELED

PaymentMethod:
  - CREDIT_CARD
  - BANK_TRANSFER
  - PAYPAL
  - CRYPTO
  - OTHER

PaymentIntegrationType:
  - PAYPAL
  - IYZICO
  - PAYTR

SubscriptionStatus:
  - ACTIVE
  - CANCELED
  - PAST_DUE
  - TRIALING
  - UNPAID

PlanInterval:
  - MONTHLY
  - YEARLY

DomainStatus:
  - PENDING
  - ACTIVE
  - FAILED
  - SUSPENDED

TenantStatus:
  - ACTIVE
  - SUSPENDED
  - ARCHIVED

QuotaType:
  - API_CALLS
  - STORAGE
  - BANDWIDTH
  - TRANSACTIONS
```

---

## Key Relationships

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           KEY RELATIONSHIPS                                 │
└─────────────────────────────────────────────────────────────────────────────┘

1. User ──1:N──> Session
   - One user can have multiple active sessions

2. User ──N:M──> Organization (via OrganizationUser)
   - Users can belong to multiple organizations
   - Organizations can have multiple users

3. Organization ──1:N──> Site
   - One organization can have multiple sites

4. Template ──1:N──> Site
   - One template can be used by multiple sites

5. Site ──1:1──> SiteConfiguration
   - Each site has one configuration

6. Site ──1:1──> HostingConfiguration
   - Each site has one hosting configuration

7. Site ──1:N──> Domain
   - One site can have multiple domains

8. Site ──1:N──> Deployment
   - One site can have multiple deployments

9. HostingPlan ──1:N──> Site
   - One hosting plan can be used by multiple sites

10. Organization ──1:N──> Payment
    - One organization can have multiple payments

11. Organization ──1:N──> Subscription
    - One organization can have multiple subscriptions

12. Plan ──1:N──> Subscription
    - One plan can have multiple subscriptions

13. Organization ──1:N──> AuditLog
    - One organization can have multiple audit logs

14. Organization ──1:N──> FeatureFlag
    - One organization can have multiple feature flags

15. Organization ──1:N──> UsageQuota
    - One organization can have multiple usage quotas
```

---

## Indexes

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATABASE INDEXES                               │
└─────────────────────────────────────────────────────────────────────────────┘

Unique Indexes:
  - User.email
  - Session.token
  - Organization.slug
  - Organization.schemaName
  - Site(organizationId, slug, environment)
  - Domain.domain
  - Payment.invoiceNumber
  - OrganizationUser(organizationId, userId)
  - FeatureFlag(organizationId, name)
  - UsageQuota(organizationId, quotaType)
  - SiteConfiguration.siteId
  - HostingConfiguration.siteId
  - TenantSettings.organizationId

Primary Keys:
  - All tables have 'id' as primary key (CUID)

Foreign Key Indexes (Recommended):
  - Site.organizationId
  - Site.templateId
  - Site.hostingPlanId
  - Payment.organizationId
  - Payment.userId
  - Payment.siteId
  - Deployment.siteId
  - Domain.siteId
```

---

## Security Features

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            SECURITY FEATURES                                │
└─────────────────────────────────────────────────────────────────────────────┘

Encrypted Fields:
  - Site.ftpPassword          (AES-256-GCM)
  - Site.dbPassword           (AES-256-GCM)
  - HostingConfiguration.controlPanelPass (AES-256-GCM)
  - HostingConfiguration.apiToken         (AES-256-GCM)
  - SiteConfiguration.apiKeys (JSON, encrypted)

Hashed Fields:
  - User.password             (bcrypt)

Sensitive Data:
  - Payment.providerPaymentId
  - Payment.providerCustomerId
  - PaymentIntegration.config (JSON)
```

---

**Schema Version:** 1.0  
**Last Updated:** 2025-12-09  
**Total Tables:** 21 (PostgreSQL) + 6 (MongoDB)  
**Total Relationships:** 15+
