# SEO SETUP & TECHNICAL CONFIGURATION GUIDE
## Rohit Royal Bridge (Primary Brand: Rohit Royal / Rohit Royal Bridge)

### 1. Executive Summary
This document outlines the end-to-end technical SEO architecture implemented for **Rohit Royal Bridge** to achieve organic dominance for the brand keywords **"Rohit Royal"** and **"Rohit Royal Bridge"**.

---

### 2. Implemented Architecture
- **Framework**: Next.js 14 App Router with Server-Side Rendering (SSR) and Metadata API.
- **Dynamic XML Sitemap**: `src/app/sitemap.ts` generates clean XML output at `https://rohitroyalbridge.com/sitemap.xml`.
- **Search Engine Directives**: `src/app/robots.ts` generates standard robots.txt at `https://rohitroyalbridge.com/robots.txt`.
- **Meta Schema Structured Data**: Integrated `BeautySalon`, `LocalBusiness`, and `Organization` JSON-LD schema markup with logo crest, business hours, and service coordinates.
- **CMS Control**: Centralized CMS SEO dashboard located at `/cms/seo` with live Google SERP preview.

---

### 3. Required Environment Variables
Add these variables to your production hosting environment:
```env
# PRODUCTION WEBSITE
NEXT_PUBLIC_SITE_URL=https://rohitroyalbridge.com

# GOOGLE SEARCH CONSOLE
GOOGLE_SITE_VERIFICATION=your_google_verification_token_here
GOOGLE_SEARCH_CONSOLE_PROPERTY=sc-domain:rohitroyalbridge.com
GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL=service-account@rohit-royal-bridge.iam.gserviceaccount.com
GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

# GOOGLE ANALYTICS
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-BX9ED8WMNN

# BING WEBMASTER
BING_SITE_VERIFICATION=
```

---

### 4. Image SEO & Cloudinary Guidelines
- Public images must include descriptive alt tags, e.g., `alt="Rohit Royal Bridge Salon Luxury Grooming Interior"`.
- Use Next.js `<Image>` component with auto WebP/AVIF compression.
