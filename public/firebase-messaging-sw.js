/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/13.5.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/13.5.0/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey: 'AIzaSyDKQlCrhwd3WGK6lKC1shl-R75mnI8cNpo',
  authDomain: 'akash-houseplanning.firebaseapp.com',
  projectId: 'akash-houseplanning',
  storageBucket: 'akash-houseplanning.firebasestorage.app',
  messagingSenderId: '806278224333',
  appId: '1:806278224333:web:046db95336e558e16c8c84',
})

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {}
  self.registration.showNotification(notification.title || 'Akash House Planning Admin', {
    body: notification.body || 'You have a new admin update.',
    icon: '/akash-house-planning-logo.png',
    data: { link: payload.fcmOptions?.link || self.location.origin },
  })
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const link = event.notification.data?.link || self.location.origin
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
    const existing = clientList.find((client) => client.url.startsWith(self.location.origin))
    if (existing) return existing.focus()
    return clients.openWindow(link)
  }))
})
