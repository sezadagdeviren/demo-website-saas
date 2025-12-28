# API Verification & Test Report

This document lists all the APIs used by the Admin panel and their current status.

## Current Working APIs (Verified in PM2 Logs)
- `POST /api/v1/admin/login` - ✅ Working
- `GET /api/v1/admin/activity` - ✅ Working (reached server)
- `GET /api/v1/admin/stats` - ✅ Working
- `GET /api/v1/admin/health` - ✅ Working
- `GET /api/v1/admin/stats/churn` - ✅ Working
- `GET /api/v1/admin/stats/growth` - ✅ Working
- `GET /api/v1/admin/stats/revenue` - ✅ Working

## Redundant or Problematic APIs (Identified in `api-client.ts`)
The following APIs were pointing to `/api/v1/sites/` instead of `/api/v1/admin/sites/`, causing permission issues for administrators:
- `getSite`
- `getSiteCustomization`
- `updateSiteBranding`
- `updateSiteVisualContent`
- `updateSiteBlocks`
- `updateSiteTypography`
- `updateSiteCode`
- `updateSiteContentData`
- `updateSiteSeo`
- `updateSiteAnalytics`
- `updateSiteStatus`

## CORS Policy Fixes Required
- [ ] Set `app.set('trust proxy', 1)` in Express to accurately handle headers from Nginx.
- [ ] Ensure `Access-Control-Allow-Origin` is explicitly set for `https://admin.digitalcrossmarketing.com`.

## Test Script (Browser Console)
You can run this in the Admin Panel browser console to verify connection:
```javascript
fetch('https://api.digitalcrossmarketing.com/api/v1/admin/health', { 
  credentials: 'include' 
}).then(r => r.json()).then(console.log).catch(console.error)
```
