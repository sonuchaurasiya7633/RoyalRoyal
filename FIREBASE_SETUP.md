# Firebase Setup Guide — Rohit Royal Bridge

This document confirms the live configuration of **Firebase Authentication** (Google Sign-In) and **Firebase Cloud Messaging (FCM)** for browser push notifications.

---

## 1. Connected Firebase Project

- **Project Name**: Rohit Royal Bridge
- **Project ID**: `rohit-royal-bridge`
- **Project Number / Sender ID**: `602932420739`
- **Web App ID**: `1:602932420739:web:0d71dcb9ab478ced63bbb6`
- **Auth Domain**: `rohit-royal-bridge.firebaseapp.com`
- **Storage Bucket**: `rohit-royal-bridge.firebasestorage.app`
- **Measurement ID**: `G-BX9ED8WMNN`
- **Web Push Certificate (VAPID Key)**: `BJvxg2PKHVU5HbOUviLMtuhRfrFClFcVvUkSdT-ooJ6XGnQUuSQhE_KjcoGVMtCobwUzU7PzV_bstYc_0p8_q_Q`

---

## 2. Server-Side Service Account (Firebase Admin SDK)

- **Service Account**: `firebase-adminsdk-fbsvc@rohit-royal-bridge.iam.gserviceaccount.com`
- **Private Key**: Configured in `.env` and `.env.local`
- **Module**: [src/lib/firebaseAdmin.ts](file:///c:/Users/sonuk/OneDrive/Desktop/RoyalRoyal/src/lib/firebaseAdmin.ts) initializes the Admin SDK and handles server-side FCM push delivery to clients and staff topic `salon-staff-alerts`.

---

## 3. Continuous Ringing Bell Chime System

Whenever a customer reserves an appointment:
1. The backend API `/api/bookings` broadcasts a `NEW_BOOKING_ALERT` over Server-Sent Events (SSE).
2. The `NotificationBell` component on the CMS top bar and customer dashboard immediately starts playing an oscillating luxury dual-tone bell chime (880 Hz / 1318.5 Hz) using the **Web Audio API**.
3. The bell rings **continuously every 2.2 seconds** with a visual vibrating beacon until clicked or until the staff member clicks **Silence Alarm**.
4. A native browser background push notification is triggered via [public/firebase-messaging-sw.js](file:///c:/Users/sonuk/OneDrive/Desktop/RoyalRoyal/public/firebase-messaging-sw.js).
