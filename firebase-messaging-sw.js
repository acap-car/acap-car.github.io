/* global importScripts, firebase, clients */
// Firebase Cloud Messaging service worker for background news notifications.
// No keys live here: the app registers this file with its Firebase web config in the
// query string (see src/hooks/useFirebaseNotificationsHook.js), taken from the
// NEXT_PUBLIC_FIREBASE_WEB_* environment variables of the build.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js')

const params = new URL(self.location.href).searchParams
const config = {
  apiKey: params.get('apiKey'),
  projectId: params.get('projectId'),
  messagingSenderId: params.get('messagingSenderId'),
  appId: params.get('appId')
}

if (config.apiKey && config.projectId && config.messagingSenderId && config.appId) {
  firebase.initializeApp(config)
  const messaging = firebase.messaging()

  messaging.onBackgroundMessage(function (payload) {
    // Only show notification if this is a data-only message (no notification property)
    if (!payload.notification && payload.data) {
      const notification = payload.data
      self.registration.showNotification(
        notification.title || 'News',
        {
          body: notification.body || '',
          icon: './favicon_io/android-chrome-192x192.png',
          image: notification.imageUrl || '',
          data: { click_action: notification.click_action || '/news/' }
        }
      )
    }
  })
}

self.addEventListener('notificationclick', function (event) {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.click_action) || '/news/'
  event.waitUntil(clients.openWindow(url))
})
