// ==============================================================================
// RRB SALON — FIREBASE ADMIN SDK (Server-Side Push & FCM Messaging)
// ==============================================================================
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getMessaging } from 'firebase-admin/messaging';

const projectId = process.env.FIREBASE_PROJECT_ID || 'rohit-royal-bridge';
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || 'firebase-adminsdk-fbsvc@rohit-royal-bridge.iam.gserviceaccount.com';
let privateKey = process.env.FIREBASE_PRIVATE_KEY || '';

if (privateKey) {
  privateKey = privateKey.replace(/\\n/g, '\n');
}

let app: App | null = null;

if (!getApps().length) {
  try {
    if (clientEmail && privateKey) {
      app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      console.log('✅ Firebase Admin SDK initialized successfully for project:', projectId);
    } else {
      app = initializeApp({
        projectId,
      });
    }
  } catch (err: any) {
    console.warn('⚠️ Firebase Admin SDK initialization warning:', err.message);
  }
} else {
  app = getApps()[0];
}

export const adminAuth = app ? getAuth(app) : null;
export const adminMessaging = app ? getMessaging(app) : null;

/**
 * Send an FCM push notification to a specific device or token
 */
export async function sendFCMNotification(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>
) {
  if (!adminMessaging) {
    console.log('[FCM Simulation] adminMessaging not ready. Notification:', { title, body, token });
    return { success: true, simulated: true };
  }

  try {
    const response = await adminMessaging.send({
      token,
      notification: {
        title,
        body,
      },
      data: data || {},
      webpush: {
        fcmOptions: {
          link: data?.url || '/cms/bookings',
        },
      },
    });
    return { success: true, messageId: response };
  } catch (error: any) {
    console.error('Error sending FCM push message:', error?.message);
    return { success: false, error: error?.message };
  }
}

/**
 * Send push notification to all staff / admins on topic or tokens
 */
export async function sendStaffPushNotification(
  title: string,
  body: string,
  data?: Record<string, string>
) {
  try {
    if (adminMessaging) {
      await adminMessaging.send({
        topic: 'salon-staff-alerts',
        notification: { title, body },
        data: data || {},
      });
    }
  } catch (e) {
    // Topic or token error handled gracefully
  }
}
