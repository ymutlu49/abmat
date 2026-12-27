/* ABMATO — Ekran yeniden çizilince basılan düğme yok olur; klavye ve ekran okuyucu sayfanın başına düşer.
   Aynı ekranda odak boşta kaldıysa aynı işi yapan yeni düğmeye, yoksa sıradaki komşusuna konur. Kendi odağını yöneten ekranlara karışmaz. */
const OD = 'button:not(:disabled), a[href], input, select, textarea, summary, [tabindex="0"]';
const goze = (v) => [...v.querySelectorAll(OD)].filter((x) => x.offsetParent);
export function odakKoru(){
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest?.('button, summary'), v = document.querySelector('.view.active'); if(!b || !v || !v.contains(b)) return;
    const is = b.getAttribute('onclick'), i = goze(v).indexOf(b);
    setTimeout(() => {
      const a = document.activeElement; if(a && a !== document.body || document.querySelector('.modal-overlay') || document.querySelector('.view.active') !== v) return;
      const L = goze(v); (is && L.find((x) => x.getAttribute('onclick') === is) || L[Math.min(Math.max(i, 0), L.length - 1)])?.focus({ preventScroll:true });
    }, 90);
  }, true);
}
