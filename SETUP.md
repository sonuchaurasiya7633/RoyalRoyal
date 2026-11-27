# Setup Guide — RohitRoyal Saloon

This guide walks you through setting up and running RohitRoyal Saloon in local development and production.

---

## Prerequisites

- **Node.js**: v18.18.0 or higher (Node 20+ recommended)
- **npm** or **yarn** or **pnpm**
- **MongoDB**: Local MongoDB instance or MongoDB Atlas URI (optional for initial build)
- **Razorpay Account** (Optional for testing payments): Test key and secret from Razorpay Dashboard
- **Cloudinary Account** (Optional for cloud media uploads): Cloud name, API key, and API secret

---

## Step 1: Install Dependencies

```bash
npm install
```

All required packages including `mongoose`, `zod`, `bcryptjs`, `jsonwebtoken`, `razorpay`, `cloudinary`, `lucide-react`, and `framer-motion` will be installed.

---

## Step 2: Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your respective credentials:
- `MONGODB_URI`: Your MongoDB connection string.
- `JWT_SECRET`: Random 32+ character string for token signing.
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Razorpay API keys.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Media uploads.

> **Note:** If `MONGODB_URI` or third-party keys are omitted, the application automatically uses resilient development fallbacks, allowing the entire app and test suite to run out-of-the-box.

---

## Step 3: Run the Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## Default Accounts

| Role | Route | Email | Password |
|---|---|---|---|
| **Super Admin** | `/cms/login` | `admin@example.com` | `Admin@12345` |
| **Customer** | `/login` | `customer@example.com` | `Customer@123` |
| **Freelancer** | `/login` | `stylist@example.com` | `Stylist@123` |

*Upon first login, the admin is prompted to set a permanent, custom password.*
