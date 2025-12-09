// Risun AI - Service Worker
// Provides offline functionality and caching

const CACHE_NAME = 'risun-ai-v1';
const OFFLINE_URL = '/offline.html';

// Files to cache on install
const STATIC_CACHE_FILES = [
    '/',
    '/index.html',
    '/login.html',
    '/signup.html',
    '/onboarding.html',
    '/chat.html',
    '/css/style.css',
    '/css/themes.css',
    '/css/animations.css',
    '/js/main.js',
    '/js/auth.js',
    '/js/onboarding.js',
    '/js/chat.js',
    '/js/news.js',
    '/js/themes.js',
    '/js/api.js',
    '/assets/logos/risun-logo.svg',
    '/manifest.json'
];

// Dynamic cache for API responses
const DYNAMIC_CACHE_NAME = 'risun-ai-dynamic-v1';

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Caching static assets');
                return cache.addAll(STATIC_CACHE_FILES);
            })
            .then(() => {
                console.log('Service Worker installed');
                return self.skipWaiting();
            })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME && cacheName !== DYNAMIC_CACHE_NAME) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // Claim clients
            self.clients.claim()
        ])
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') return;
    
    // Skip Chrome extensions
    if (url.protocol === 'chrome-extension:') return;
    
    // Handle different types of requests
    if (url.origin === self.location.origin) {
        // Same-origin requests
        event.respondWith(
            caches.match(request)
                .then((cachedResponse) => {
                    // Return cached response if available
                    if (cachedResponse) {
                        return cachedResponse;
                    }
                    
                    // Otherwise fetch from network
                    return fetch(request)
                        .then((response) => {
                            // Cache the response if it's valid
                            if (response.status === 200 && response.type === 'basic') {
                                const responseToCache = response.clone();
                                caches.open(CACHE_NAME)
                                    .then((cache) => {
                                        cache.put(request, responseToCache);
                                    });
                            }
                            return response;
                        })
                        .catch(() => {
                            // If network fails and we're offline
                            if (request.headers.get('Accept')?.includes('text/html')) {
                                return caches.match(OFFLINE_URL);
                            }
                        });
                })
        );
    } else if (url.pathname.includes('/api/')) {
        // API requests - cache with network-first strategy
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Clone the response to cache it
                    const responseToCache = response.clone();
                    
                    caches.open(DYNAMIC_CACHE_NAME)
                        .then((cache) => {
                            cache.put(request, responseToCache);
                        });
                    
                    return response;
                })
                .catch(() => {
                    // If network fails, try cache
                    return caches.match(request);
                })
        );
    } else if (request.headers.get('Accept')?.includes('image')) {
        // Image requests - cache-first strategy
        event.respondWith(
            caches.match(request)
                .then((cachedResponse) => {
                    if (cachedResponse) {
                        return cachedResponse;
                    }
                    
                    return fetch(request)
                        .then((response) => {
                            if (response.status === 200) {
                                const responseToCache = response.clone();
                                caches.open(DYNAMIC_CACHE_NAME)
                                    .then((cache) => {
                                        cache.put(request, responseToCache);
                                    });
                            }
                            return response;
                        });
                })
        );
    }
});

self.addEventListener('message', (event) => {
    if (event.data.type === 'CLEAR_CACHE') {
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    return caches.delete(cacheName);
                })
            );
        }).then(() => {
            event.source.postMessage({ type: 'CACHE_CLEARED' });
        });
    }
    
    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-messages') {
        event.waitUntil(syncOfflineMessages());
    }
});

async function syncOfflineMessages() {
    const db = await openDatabase();
    const messages = await getAllOfflineMessages(db);
    
    for (const message of messages) {
        try {
            await sendMessageToAPI(message);
            await deleteOfflineMessage(db, message.id);
        } catch (error) {
            console.error('Failed to sync message:', error);
        }
    }
}

function openDatabase() {
    return new Promise((resolve) => {
        const request = indexedDB.open('risun-ai-offline', 1);
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('messages')) {
                db.createObjectStore('messages', { keyPath: 'id' });
            }
        };
        
        request.onsuccess = (event) => {
            resolve(event.target.result);
        };
    });
}

function getAllOfflineMessages(db) {
    return new Promise((resolve) => {
        const transaction = db.transaction(['messages'], 'readonly');
        const store = transaction.objectStore('messages');
        const request = store.getAll();
        
        request.onsuccess = () => {
            resolve(request.result);
        };
    });
}

function deleteOfflineMessage(db, id) {
    return new Promise((resolve) => {
        const transaction = db.transaction(['messages'], 'readwrite');
        const store = transaction.objectStore('messages');
        const request = store.delete(id);
        
        request.onsuccess = () => {
            resolve();
        };
    });
}

async function sendMessageToAPI(message) {
    // Implementation would send message to actual API
    console.log('Syncing offline message:', message);
}   