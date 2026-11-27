# Deployment Guide — RohitRoyal Saloon

This document provides instructions for deploying RohitRoyal Saloon to production environments such as **Vercel**, **Docker**, or **Ubuntu VPS (PM2 / NGINX)**.

---

## Option 1: Deploying on Vercel (Recommended)

1. **Connect Repository**:
   Push the project to GitHub or GitLab and import it on [Vercel](https://vercel.com).

2. **Configure Environment Variables**:
   In the Vercel dashboard, under **Settings > Environment Variables**, add the variables from `.env.example`:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

3. **Deploy**:
   Click **Deploy**. Next.js will automatically compile all pages and routes with zero build errors.

---

## Option 2: Docker Containerization

Create a `Dockerfile`:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t rohitroyal-salon .
docker run -p 3000:3000 --env-file .env rohitroyal-salon
```

---

## Option 3: Production VPS (Ubuntu / PM2 / NGINX)

```bash
# 1. Clone repository and install
git clone <repo-url> /var/www/rohitroyal-salon
cd /var/www/rohitroyal-salon
npm ci

# 2. Build production assets
npm run build

# 3. Start process with PM2
pm2 start npm --name "rohitroyal-salon" -- start
pm2 save
pm2 startup
```

Configure NGINX reverse proxy pointing to `http://127.0.0.1:3000` with SSL via Let's Encrypt Certbot.
