/// <reference lib="webworker" />
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<string | { url: string; revision: string | null }> };

// Activate SW immediately and take control of all clients
self.skipWaiting();
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Open-Meteo weather API: network-first with 1h cache
registerRoute(
  ({ url }) =>
    url.hostname === 'api.open-meteo.com' ||
    url.hostname === 'geocoding-api.open-meteo.com',
  new NetworkFirst({ cacheName: 'weather-api', networkTimeoutSeconds: 5 }),
);
