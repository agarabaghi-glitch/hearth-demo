// Hearth service worker — Web Push delivery + notification tap handling.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { /* non-JSON payload */ }
  const title = data.title || "Hearth";
  const options = {
    body: data.body || "",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: data.alert_id ? "hearth-" + data.alert_id : "hearth",
    data: { url: data.url || "/family" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Default to the SW scope root so deep-path hosting (e.g. GitHub Pages subpath) works.
  const url = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of allClients) {
      if ("focus" in client) {
        if ("navigate" in client) { try { await client.navigate(url); } catch (_) {} }
        return client.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});