# Appointment Booking Workflow — RohitRoyal Saloon

This document explains the end-to-end customer booking journey, slot allocation algorithm, concurrency conflict prevention, and cancellation rules.

---

## 1. Booking Architecture Overview

RohitRoyal Saloon operates a **100% In-Salon Physical Experience**.
Customers select treatments online and visit the physical salon studio at their scheduled appointment time.
**Google Maps tracking, geolocation prompts, and 5 KM radius restrictions are completely removed.**

---

## 2. Step-by-Step Customer Journey

```mermaid
flowchart TD
    A["1. Select Services"] --> B["2. Choose Stylist or Any Available"]
    B --> C["3. Select Date & Computed Available Slot"]
    C --> D["4. Enter Customer Information"]
    D --> E["5. Review Order & Apply Coupons"]
    E --> F{"6. Payment Choice"}
    F -->|Online Razorpay| G["Razorpay UPI / Card Checkout"]
    F -->|Pay at Salon| H["Instant Reserved Booking"]
    G --> I["HMAC Webhook Verified"]
    I --> J["7. Confirmed Booking & Invoice Generated"]
    H --> J
    J --> K["Real-Time SSE Event Dispatched to CMS & Dashboard"]
```

### Step 1: Multi-Service Selection
- Customers browse the service menu (e.g. Royal Fade Haircut + Signature Beard Sculpting).
- Total duration (e.g. 45 min + 30 min = 75 min) and total subtotal are calculated in real time.

### Step 2: Stylist Selection
- Customers can pick their preferred master barber or choose **Any Available Professional**.
- Only stylists qualified for all selected treatments are eligible.

### Step 3: Date & Slot Allocation
- The backend `/api/availability` endpoint computes open slots considering:
  - Salon hours (09:00 AM – 09:30 PM).
  - Existing confirmed bookings.
  - 15-minute buffer time between clients for chair sanitization and prep.
- Expired or past slots are strictly disabled.

### Step 4 & 5: Customer Details & Order Review
- Pre-filled for authenticated customers.
- Transparent price breakdown: Subtotal + CGST (9%) + SGST (9%) - Discount.

### Step 6: Payment Execution
- **Pay Online**: Razorpay checkout with UPI QR, Google Pay, PhonePe, Cards, NetBanking.
- **Pay at Salon**: Chair confirmed; payment settled in cash or card upon visit.

### Step 7: Confirmation & Synchronization
- Unique booking reference generated (e.g. `BK-1001`).
- Saved atomically in MongoDB to prevent double-booking.
- Dispatched via SSE (`/api/realtime/events`) to the customer dashboard and CMS calendar instantly.

---

## 3. Concurrency Protection & Overlap Prevention

```typescript
// Collision validation logic in src/lib/bookingEngine.ts
if (Math.max(proposedStart, bookedStart) < Math.min(proposedEnd, bookedEnd)) {
  // Reject: Overlap detected
  return 409 Conflict;
}
```

Duplicate booking attempts for the same stylist, date, and overlapping time range are rejected at the database level.
