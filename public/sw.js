// Retires the service worker that Barefoot Dive, the planner, used at this address.
//
// Browsers that opened the planner here still answer visits from its cache, so they would never see
// this site. They check /sw.js for an update, find this file, and run it once: it deletes the cached
// planner, removes itself, and reloads any open window from the network.
//
// It never touches localStorage or IndexedDB: old plans and Tank Bank records stay where they are.
// No page on this site registers a service worker.
// Keep this file for at least 12 months after barefootdive.app moves to this site.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: "window" });
      // One window that refuses to reload must not stop the others.
      await Promise.allSettled(windows.map((client) => client.navigate(client.url)));
    })(),
  );
});
