# Database Schema — RohitRoyal Saloon

The database layer is modeled with **Mongoose (MongoDB)** with strict typing, indexes, and schema validations in `src/models/index.ts`.

---

## Collections & Schemas

### 1. `User` (`users`)
- `name`: String (required)
- `email`: String (unique, index)
- `password`: String (bcrypt hash)
- `phone`: String
- `role`: Enum (`SUPER_ADMIN`, `SHOP_ADMIN`, `FREELANCER`, `CUSTOMER`)
- `status`: Enum (`ACTIVE`, `SUSPENDED`)
- `avatar`: String (URL)
- `requirePasswordChange`: Boolean
- `createdAt`, `updatedAt`: Timestamps

### 2. `Service` (`services`)
- `name`: String (required)
- `category`: String (index)
- `price`: Number (required, min 0)
- `duration`: Number (minutes, required)
- `description`: String
- `image`: String (URL)
- `featured`: Boolean
- `status`: Enum (`ACTIVE`, `INACTIVE`)

### 3. `Booking` (`bookings`)
- `bookingId`: String (unique index, e.g. `BK-1001`)
- `userId`: ObjectId ref `User` (optional)
- `customerName`: String (required)
- `customerEmail`: String (required)
- `customerPhone`: String (required)
- `serviceName`: String (required)
- `date`: String (YYYY-MM-DD, compound index with time and stylist)
- `time`: String (HH:MM AM/PM)
- `stylist`: String (required)
- `price`: Number (required)
- `status`: Enum (`PENDING`, `CONFIRMED`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `REJECTED`, `NO_SHOW`)
- `paymentStatus`: Enum (`AWAITING_PAYMENT`, `PAID`, `REFUNDED`, `FAILED`)
- `paymentId`: String

### 4. `Payment` (`payments`)
- `orderId`: String (Razorpay order ID)
- `paymentId`: String (Razorpay payment ID, unique index)
- `bookingId`: String
- `amount`: Number
- `currency`: String (default `INR`)
- `status`: Enum (`CAPTURED`, `FAILED`, `REFUNDED`, `PENDING`)
- `method`: String (UPI, CARD, NETBANKING, CASH)
- `rawPayload`: Schema.Types.Mixed

### 5. `Refund` (`refunds`)
- `refundId`: String (unique)
- `paymentId`: String
- `bookingId`: String
- `amount`: Number
- `reason`: String
- `status`: Enum (`PENDING`, `PROCESSED`, `REJECTED`)

### 6. `Coupon` (`coupons`)
- `code`: String (uppercase, unique)
- `discountType`: Enum (`PERCENT`, `FLAT`)
- `discountValue`: Number
- `minOrderValue`: Number
- `expiryDate`: String
- `usageLimit`: Number
- `usedCount`: Number
- `isActive`: Boolean

### 7. `Review` (`reviews`)
- `customerName`: String
- `rating`: Number (1 to 5)
- `comment`: String
- `service`: String
- `status`: Enum (`APPROVED`, `PENDING`, `REJECTED`)

### 8. `AuditLog` (`audit_logs`)
- `userId`: String
- `userName`: String
- `action`: String
- `target`: String
- `ipAddress`: String
- `status`: Enum (`SUCCESS`, `WARNING`, `FAILED`)
- `timestamp`: Date
