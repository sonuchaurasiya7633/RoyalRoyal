# Environment Configuration Guide — RohitRoyal Saloon

This document explains every configuration key defined in `.env` and `.env.example`.

---

## 1. Core Server Settings
| Variable | Description | Default / Example |
|---|---|---|
| `NODE_ENV` | Runtime environment mode | `development` / `production` |
| `PORT` | Local web server listening port | `3000` |
| `NEXT_PUBLIC_APP_URL` | Public domain of the application | `http://localhost:3000` |

---

## 2. Administrator Seeding
| Variable | Description | Notes |
|---|---|---|
| `ADMIN_INITIAL_EMAIL` | Default login email for super admin | `admin@example.com` |
| `ADMIN_INITIAL_PASSWORD` | Default initial password | Prompt forces password change on first login |

---

## 3. Database & Authentication
| Variable | Description | Notes |
|---|---|---|
| `MONGODB_URI` | MongoDB connection URI string | Supports MongoDB Atlas connection strings with SSL |
| `MONGODB_DB_NAME` | Target database collection cluster name | Default: `rohitroyal_salon` |
| `JWT_SECRET` | Secret key used for signing JWT tokens | Must be a strong, random 32+ character string in production |
| `JWT_EXPIRES_IN` | Token duration | Default: `7d` |

---

## 4. Razorpay Payment Gateway
| Variable | Description | Notes |
|---|---|---|
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public merchant key for checkout | Prefix: `rzp_test_...` or `rzp_live_...` |
| `RAZORPAY_KEY_SECRET` | Private server secret | Used for order creation and verification |
| `RAZORPAY_WEBHOOK_SECRET` | Secret configured on Razorpay dashboard | Used for HMAC-SHA256 signature verification |

---

## 5. Cloudinary Media Storage
| Variable | Description | Notes |
|---|---|---|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account cloud identifier | Public |
| `CLOUDINARY_API_KEY` | Public key for Cloudinary API | Private |
| `CLOUDINARY_API_SECRET` | Secret key for Cloudinary API | Private |

---

## 6. Email SMTP (Optional)
| Variable | Description | Notes |
|---|---|---|
| `SMTP_HOST` | Mail host server | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port | `587` (TLS) or `465` (SSL) |
| `SMTP_USER` | Email username | Private |
| `SMTP_PASSWORD` | Email app password | Private |
