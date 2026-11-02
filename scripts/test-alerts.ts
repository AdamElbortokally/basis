// Tests for price-drop notifications: what the watch function accepts and the text it pushes.
// Run with: npm run test:alerts (part of npm run build).
import assert from "node:assert/strict";
import { alertPath, isPushEndpoint, parseSubscribe, pushText } from "../lib/alerts.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

const sub = { endpoint: "https://fcm.googleapis.com/fcm/send/abc123", keys: { p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM", auth: "tBHItJI5svbpez7KI4CCXg" } };
const watch = { slug: "galaxy-s26-ultra", market: "SA", url: "https://www.samsung.com/sa_en/smartphones/galaxy-s26-ultra/buy/", variant: "256 GB | 12 GB", currency: "SAR", price: 4599, name: "Galaxy S26 Ultra", lang: "en" };
const ok = () => parseSubscribe({ subscription: sub, watch });

test("a normal request is accepted", () => {
  const r = ok();
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.value.slug, "galaxy-s26-ultra");
});

test("only real push services are accepted", () => {
  for (const e of [
    "https://fcm.googleapis.com/fcm/send/x",
    "https://updates.push.services.mozilla.com/wpush/v2/x",
    "https://web.push.apple.com/x",
    "https://wns2-par02p.notify.windows.com/w/?token=x",
  ])
    assert.ok(isPushEndpoint(e), e);
  for (const e of [
    "http://fcm.googleapis.com/x",
    "https://evil.example/x",
    "https://fcm.googleapis.com.evil.example/x",
    "https://user:pw@fcm.googleapis.com/x",
    "https://fcm.googleapis.com:8443/x",
    "https://169.254.169.254/latest/meta-data",
    "https://localhost/x",
    "not a url",
    42,
    null,
  ])
    assert.ok(!isPushEndpoint(e), String(e));
});

test("bad subscriptions, markets, currencies and prices are refused", () => {
  const bad = (patch: object) => assert.ok(!parseSubscribe({ subscription: sub, watch: { ...watch, ...patch } }).ok, JSON.stringify(patch));
  bad({ market: "AE" });
  bad({ currency: "EGP" });
  bad({ price: 0 });
  bad({ price: -5 });
  bad({ price: "4599" });
  bad({ price: Infinity });
  bad({ slug: "Galaxy S26" });
  bad({ url: "http://example.com" });
  bad({ variant: "" });
  bad({ name: "   " });
  bad({ lang: "fr" });
  assert.ok(!parseSubscribe({ subscription: { ...sub, keys: { p256dh: "x", auth: "y" } }, watch }).ok);
  assert.ok(!parseSubscribe({ subscription: { ...sub, endpoint: "https://evil.example/x" }, watch }).ok);
  assert.ok(!parseSubscribe({}).ok);
  assert.ok(!parseSubscribe(null).ok);
});

test("names are cleaned and capped", () => {
  const r = parseSubscribe({ subscription: sub, watch: { ...watch, name: `Phone\n\u0000${"x".repeat(200)}` } });
  assert.ok(r.ok);
  if (r.ok) {
    assert.ok(r.value.name.length <= 80);
    assert.ok(!/[\u0000-\u001f]/.test(r.value.name));
  }
});

test("notification text keeps the figures in both languages", () => {
  const p = { name: "Galaxy S26 Ultra", store: "Samsung Saudi Arabia", currency: "SAR", was: 4599, now: 4299 };
  assert.match(pushText("en", p).body, /4,299 SAR.*4,599/);
  assert.match(pushText("ar", p).body, /4,299 SAR.*4,599/);
  assert.equal(alertPath("en", "galaxy-s26-ultra"), "/phones/galaxy-s26-ultra/#prices");
  assert.equal(alertPath("ar", "galaxy-s26-ultra"), "/ar/phones/galaxy-s26-ultra/#prices");
});

console.log(`✓ Price alerts: ${n} tests passed`);
