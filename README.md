# RohitRoyal Saloon (RRB) — Luxury Men's Grooming & Management Platform

A high-end, production-grade salon management website, customer appointment booking engine, and centralized CMS built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB with Mongoose**, **Razorpay Payments**, **Firebase Authentication (Google Sign-In)**, **Firebase Cloud Messaging (FCM)**, and **Cloudinary**.

---

## 🌟 Highlights & Key Upgrades

- **New Luxury Brand Identity**: Official golden barbershop crest logo featuring scissors and the RRB monogram on charcoal black (`public/logo.png`).
- **100% In-Salon Experience (Google Maps & Radius System Removed)**:
  - All geolocation permission popups, GPS radius restrictions, and distance checks are completely eliminated.
  - Customers can browse and book appointments universally without sharing their live location.
- **Advanced Salon Booking Engine**:
  - Multi-service selection with automatic duration aggregation.
  - Staff qualification check and **Any Available Professional** assignment.
  - Interactive date/time calendar with **15-minute sanitization buffer**.
  - Atomic slot collision prevention in `src/lib/bookingEngine.ts`.
  - Payment modes: Full Online Razorpay, Partial Advance Deposit, or Pay at Salon.
- **Centralized Admin CMS (`/cms`)**:
  - Secure login (`/cms/login`) with brute force rate limiting and forced first-time password change.
  - **Platform Dashboard (`/cms/dashboard`)**: Real-time revenue GMV counter and analytics.
  - **Appointment Calendar (`/cms/calendar`)**: Real-time daily/weekly chair schedule.
  - **Staff & Stylists (`/cms/staff`)**: Specializations, working shifts, and commission rates.
  - **Services & Pricing (`/cms/services`)**: Treatment catalog, duration, and prices in ₹.
  - **Packages & Combos (`/cms/packages`)**: Grooming packages and combo deals.
  - **Inventory & Consumables (`/cms/inventory`)**: Stock counts, suppliers, and low-stock alerts.
  - **Users & Roles (`/cms/users`)**: Role-based access control.
  - **Financial Ledger & Refunds (`/cms/payments`, `/cms/refunds`)**: Razorpay transactions and one-click refunds.
  - **Marketing & Content (`/cms/coupons`, `/cms/reviews`, `/cms/media`, `/cms/blogs`, `/cms/faqs`, `/cms/enquiries`, `/cms/settings`, `/cms/audit-logs`)**.
- **Integrated Customer Portal (`/dashboard`)**:
  - View upcoming and past appointments (`/dashboard/bookings`).
  - Real-time SSE booking progress tracker (`/dashboard/bookings/[id]`).
  - Download official CGST/SGST tax invoices.
  - Service reviews and ratings (`/dashboard/reviews`).
  - Account preferences (`/dashboard/settings`) and support concierge (`/dashboard/support`).
- **Firebase & Real-time Integration**:
  - Google Sign-In via Firebase Auth.
  - Push notifications via Firebase Cloud Messaging (`public/firebase-messaging-sw.js`).
  - Server-Sent Events (`/api/realtime/events`) for live dashboard-to-CMS synchronization.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Run development server
npm run dev

# 4. Open in browser
http://localhost:3000
```

- **Default Admin Login**: `admin@example.com` / `Admin@12345` at `/cms/login`
- **Customer Portal**: `/dashboard`
- **Public Website**: `/`
