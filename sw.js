// Hearth service worker — Web Push delivery + notification tap handling.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { /* non-JSON payload */ }
  const title = data.title || "Hearth";
  // Resolve against the SW scope so subpath hosting (e.g. GitHub Pages) works.
  const at = (path) => new URL(path, self.registration.scope).href;
  const options = {
    body: data.body || "",
    icon: at("icon-192.png"),
    badge: at("icon-192.png"),
    tag: data.alert_id ? "hearth-" + data.alert_id : "hearth",
    data: { url: at("family") },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || new URL("family", self.registration.scope).href;
  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of allClients) {
      if (new URL(client.url).pathname.includes("/home")) continue; // never take over a kiosk
      if ("focus" in client) {
        if ("navigate" in client) { try { await client.navigate(url); } catch (_) {} }
        return client.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});