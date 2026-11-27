# Administrator Guide — RohitRoyal Saloon CMS

This handbook details the daily operational workflows, access control, and administrative procedures for managing the **RohitRoyal Saloon (RRB)** platform via `/cms`.

---

## 1. CMS Access & Authentication

- **Entry URL**: `/cms/login`
- **Dashboard**: `/cms/dashboard`
- **Default Development Credentials**:
  - **Email**: `admin@example.com`
  - **Password**: `Admin@12345`
- **Brute Force Protection**: Locked after 5 consecutive failed login attempts with a 15-minute cooldown.
- **First Login Policy**: Upon first login with default credentials, administrators must enter a new, secure permanent password before accessing operational modules.
- **Forgot Password**: Password reset email or emergency master recovery token flow.

---

## 2. Platform Modules

### A. Appointment Operations (`/cms/bookings` & `/cms/calendar`)
- **Live Queue**: View all customer reservations sorted by time and date.
- **Status Lifecycle**:
  - `Pending Confirmation`: Requires staff review or automated confirmation.
  - `Confirmed`: Chair reserved for customer.
  - `Checked In`: Customer has arrived at the physical salon studio.
  - `In Service`: Master barber has started treatment.
  - `Completed`: Haircut & styling finished; tax invoice finalized.
  - `Cancelled`: Appointment cancelled; slot released immediately.
- **Visual Calendar**: Daily and weekly views displaying chair occupancy, stylist breaks, and walk-in allocations.

### B. Stylists & Staff Management (`/cms/staff`)
- Add, update, and manage barbers, artisans, and grooming technicians.
- Configure working hours, shifts, weekly holidays, and leaves.
- Assign commission rates (%) per completed service.

### C. Services & Treatment Catalog (`/cms/services`)
- Full CRUD for haircuts, beard trims, luxury facials, hair coloring, and spa treatments.
- Set pricing in ₹, duration in minutes, category classification, and promotional feature flags.

### D. Inventory & Consumables (`/cms/inventory`)
- Real-time stock counts for beard oils, clays, facial masks, and single-use razor blades.
- Minimum stock thresholds with automated **Low Stock Alerts**.
- Log stock additions, usage deductions, and supplier contact details.

### E. Financial Ledger & Refunds (`/cms/payments` & `/cms/refunds`)
- View captured Razorpay transactions with HMAC-SHA256 signature verification badges.
- Download GST-compliant tax invoices.
- One-click customer refund processing back to the original payment source.

### F. Marketing & Website CMS (`/cms/coupons`, `/cms/reviews`, `/cms/media`, `/cms/settings`)
- Create promotional coupon codes with minimum order values and expiry dates.
- Moderate customer reviews and 5-star ratings before live publication.
- Upload high-resolution salon photography to Cloudinary.
- Manage working hours, GST rates, meta tags, and contact details.

### G. Security Audit Logs (`/cms/audit-logs`)
- Immutable administrative action stream recording actor name, IP address, timestamp, and target resource.
