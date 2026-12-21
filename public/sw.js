// Retires the service worker that Barefoot Dive, the planner, used at this address.
//
// Browsers that opened the planner here still answer visits from its cache, so they would never see
// this site. They check /sw.js for an update, find this file, and run it once: it deletes the cached
// planner, removes itself, and moves any open window to the home page.
//
// It never touches localStorage or IndexedDB: old plans and Tank Bank records stay where they are.
// No page on this site registers a service worker.
// Keep this file for at least 12 months after barefootdive.app moves to this site.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(retire());
});

// Activation runs once, so a step that fails must not stop the steps after it.
async function retire() {
  const names = await caches.keys().catch(() => []);
  await Promise.allSettled(names.map((name) => caches.delete(name)));
  await self.registration.unregister().catch(() => false);

  // WebKit does not list a window that is still loading the old planner, so look again later.
  const moved = new Set();
  await moveWindows(moved);
  await new Promise((resolve) => setTimeout(resolve, 2000));
  await moveWindows(moved);
}

// The old planner answered every address here, so its windows go to the home page. Safari before 16
// refuses. There the old planner reloads itself, because it does that when a new worker is active.
async function moveWindows(moved) {
  const windows = await self.clients.matchAll({ type: "window" }).catch(() => []);
  await Promise.allSettled(
    windows
      .filter((client) => !moved.has(client.id))
      .map(async (client) => {
        moved.add(client.id);
        await client.navigate("/");
      }),
  );
}
