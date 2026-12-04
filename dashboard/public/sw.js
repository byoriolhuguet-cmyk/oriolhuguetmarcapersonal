// Service worker mínimo para que el panel se pueda instalar como app.
// No guarda nada en caché: los datos son privados y siempre se piden a la red.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
