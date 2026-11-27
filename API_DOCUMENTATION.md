# API Documentation — RohitRoyal Saloon

All backend APIs are built using Next.js App Router route handlers with Zod schema validation, JWT bearer tokens, and standardized JSON responses.

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Create a new user account.
- **Request Body**:
  ```json
  {
    "name": "Aryan Sharma",
    "email": "aryan@example.com",
    "password": "Password@123",
    "phone": "+91 98765 43210",
    "role": "CUSTOMER"
  }
  ```
- **Response (200)**:
  ```json
  {
    "success": true,
    "user": { "id": "...", "name": "Aryan Sharma", "email": "aryan@example.com", "role": "CUSTOMER" },
    "token": "eyJhbGciOi..."
  }
  ```

### `POST /api/auth/login`
Authenticate a user or administrator.
- **Request Body**:
  ```json
  {
    "email": "admin@example.com",
    "password": "Admin@12345"
  }
  ```
- **Response (200)**:
  ```json
  {
    "success": true,
    "user": { "id": "super-admin-01", "name": "Master Rohit", "role": "SUPER_ADMIN" },
    "token": "eyJhbGciOi..."
  }
  ```

---

## 2. Bookings Endpoints

### `GET /api/bookings`
Fetch salon bookings (supports pagination and date filtering).

### `POST /api/bookings`
Reserve a salon appointment.
- **Request Body**:
  ```json
  {
    "customerName": "Amit Roy",
    "customerEmail": "amit@example.com",
    "customerPhone": "+91 98765 43210",
    "serviceName": "Royal Fade Haircut",
    "price": 499,
    "date": "2024-11-25",
    "time": "04:00 PM",
    "stylist": "Rohit Sharma",
    "paymentMethod": "ONLINE"
  }
  ```
- **Conflict Handling**: Returns `409 Conflict` if the requested slot is already booked for that stylist.

### `PATCH /api/bookings/[id]`
Update booking status or stylist assignment. Emits a real-time event to connected SSE clients.

---

## 3. Payments & Invoices

### `POST /api/payments/webhook`
Razorpay webhook receiver.
- Headers: `x-razorpay-signature`
- Validates payload HMAC-SHA256 signature with `RAZORPAY_WEBHOOK_SECRET`.
- On `payment.captured`: Updates booking status to `CONFIRMED` and payment status to `PAID`.

### `POST /api/payments/refund`
Initiates a refund for a cancelled booking.
- **Request Body**:
  ```json
  {
    "paymentId": "pay_98a7sdf",
    "bookingId": "BK-1001",
    "amount": 1060.82,
    "reason": "Cancelled by customer 24 hours prior"
  }
  ```

### `GET /api/invoices/[bookingId]`
Returns an official, printable HTML Tax Invoice with CGST/SGST calculations.

---

## 4. Real-time & Health

### `GET /api/realtime/events`
Server-Sent Events (SSE) stream.
- Supports client connection: `const es = new EventSource('/api/realtime/events');`
- Broadcasts updates when bookings are confirmed, assigned, or completed.

### `GET /api/health`
System status check returning database connectivity, uptime, and integration health.
