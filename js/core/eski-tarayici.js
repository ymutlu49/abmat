/* Eski telefonlar: iOS 15.4’ten ve Chrome 92’den önceki tarayıcılarda bulunmayan işlevler.
   Uygulamanın geri kalanı yüklenmeden önce çalışır (js/main.js’in ilk satırı).
   Söz dizimi derlemede çevrilir (build-site.mjs 3a); burada yalnız eksik işlevler durur. */
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value(i) { const n = Math.trunc(i) || 0; return this[n < 0 ? this.length + n : n]; }, writable:true, configurable:true });
if (window.crypto && !crypto.randomUUID) {
  const kimlik = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join(''); };
  try { crypto.randomUUID = kimlik; } catch { Object.defineProperty(crypto, 'randomUUID', { value:kimlik }); }
}
