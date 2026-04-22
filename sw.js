const CACHE_NAME = 'bb-dost-pro-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css'
];

// Install Event - Caching Assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate Event - Cleanup old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event - Network First Strategy for API, Cache First for Assets
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // For API calls or Firebase, try network first
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

// Background Sync - Syncing offline installations
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-installations') {
    event.waitUntil(syncInstallations());
  }
});

// Push Notifications - Handling incoming messages
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : { title: 'B&B Dost Update', body: 'You have a new notification!' };
  
  const options = {
    body: data.body,
    icon: 'https://picsum.photos/seed/bb-icon/192/192',
    badge: 'https://picsum.photos/seed/bb-icon/96/96',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification Click - Opening the app
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});

// Mock Sync Function
async function syncInstallations() {
  console.log('Syncing offline data...');
  // In a real app, you would read from IndexedDB and send to your API
}
