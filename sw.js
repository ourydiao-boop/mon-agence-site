// Service worker MINIMAL de Mon Agence (16/12/2026) : notifications push seulement.
// Volontairement AUCUN cache hors ligne : l'application reste servie telle quelle (pas de version périmée possible).
// Message reçu (chiffré par la fonction « notifier ») : { titre, corps, lien, tag, type }.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { corps: e.data ? e.data.text() : "" }; }
  const lien = typeof d.lien === "string" && d.lien.startsWith("/") ? d.lien : "/";
  e.waitUntil(self.registration.showNotification(d.titre || "Mon Agence", {
    body: d.corps || "Du nouveau dans Mon Agence.",
    icon: "/icone-192.png",
    badge: "/favicon-32.png",
    tag: d.tag || "mon-agence",
    renotify: true,
    data: { lien },
  }));
});

// Clic : ouvre (ou ramène au premier plan) Mon Agence directement sur la fiche.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const lien = (e.notification.data && e.notification.data.lien) || "/";
  const cible = new URL(lien, self.location.origin).href;
  e.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const f of fenetres) {
      if (new URL(f.url).origin === self.location.origin) {
        await f.focus();
        f.postMessage({ type: "ma-ouvrir", lien });
        return;
      }
    }
    await self.clients.openWindow(cible);
  })());
});
