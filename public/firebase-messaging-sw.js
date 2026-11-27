// Firebase Cloud Messaging Service Worker for Rohit Royal Bridge
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyBSFI3FViUdT1hyDDTjxRXaBMyI3WvkbnU",
  authDomain: "rohit-royal-bridge.firebaseapp.com",
  projectId: "rohit-royal-bridge",
  storageBucket: "rohit-royal-bridge.firebasestorage.app",
  messagingSenderId: "602932420739",
  appId: "1:602932420739:web:0d71dcb9ab478ced63bbb6",
  measurementId: "G-BX9ED8WMNN"
};

if (firebase.apps.length === 0) {
  firebase.initializeApp(firebaseConfig);
}

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);
  const notificationTitle = payload.notification?.title || 'Rohit Royal Bridge';
  const notificationOptions = {
    body: payload.notification?.body || 'New booking or appointment update received.',
    icon: '/logo.png',
    badge: '/logo.png',
    vibrate: [200, 100, 200, 100, 400],
    requireInteraction: true,
    data: payload.data || { url: '/cms/bookings' }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || '/cms/bookings';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let client of windowClients) {
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
