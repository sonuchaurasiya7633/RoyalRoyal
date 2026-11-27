# Payment Setup Guide (Razorpay) — RohitRoyal Saloon

This document explains how to configure Razorpay payments, webhooks, HMAC signature verification, and automated refunds.

---

## 1. Razorpay Account & API Keys

1. Sign up or log in to the [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Navigate to **Settings > API Keys**.
3. Generate **Key ID** and **Key Secret** (Use *Test Mode* during development).
4. Add these credentials to your `.env`:
   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   RAZORPAY_WEBHOOK_SECRET=your_custom_webhook_secret_phrase
   ```

---

## 2. Webhook Configuration

1. In Razorpay Dashboard, navigate to **Settings > Webhooks > Add New Webhook**.
2. **Webhook URL**:
   `https://yourdomain.com/api/payments/webhook`
   *(For local testing, use ngrok or localtunnel, e.g. `https://xxxx.ngrok.io/api/payments/webhook`)*
3. **Secret**: Enter the exact string used in `RAZORPAY_WEBHOOK_SECRET`.
4. **Active Events**:
   - `payment.captured`
   - `payment.failed`
   - `refund.created`
   - `refund.processed`
5. Click **Create Webhook**.

---

## 3. Security & Verification Architecture

- **HMAC-SHA256 Signature**:
  Every incoming webhook payload is checked in [src/app/api/payments/webhook/route.ts](file:///c:/Users/sonuk/OneDrive/Desktop/RoyalRoyal/src/app/api/payments/webhook/route.ts):
  ```typescript
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(bodyText)
    .digest('hex');
  ```
- **Idempotent Settlement**: Repeated webhook events for the same order do not duplicate payments.
- **Refund Engine**: When a customer cancels through the dashboard, `/api/payments/refund` triggers automatic payment reversal to the original source.
- **Tax Invoice**: Accessible at `/api/invoices/[bookingId]` with formal CGST (9%) and SGST (9%) line items compliant with Section 31 of the CGST Act.
