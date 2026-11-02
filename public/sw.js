// Basis service worker. It does one thing: show a price-drop notification pushed by Basis's `notify`
// function, and open the phone's page when it is clicked. It caches nothing and runs no other code.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {};
  }
  const title = typeof data.title === "string" ? data.title : "Basis";
  const body = typeof data.body === "string" ? data.body : "";
  const url = typeof data.url === "string" && data.url.charAt(0) === "/" ? data.url : "/";
  event.waitUntil(self.registration.showNotification(title, { body: body, tag: typeof data.tag === "string" ? data.tag : undefined, data: { url: url } }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.indexOf(self.location.origin) === 0 && "focus" in c) {
          if ("navigate" in c) c.navigate(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
