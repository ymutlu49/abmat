/* ABMATO — Cihazın kendi takvimine göre gün: “2026-12-27”. toISOString() UTC günü verir; gece yarısından sonra dünü gösterirdi. */
const iki = (n) => String(n).padStart(2, '0');
export const yerelGun = (d = new Date()) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
