/* ══════════════════════════════════════════════════════════
   ABMATO — ExportService
   İlerleme verisini öğretmen/RAM ile paylaşılabilir formatlara
   çevirir: CSV (Excel) ve yazdırılabilir HTML (PDF için).
══════════════════════════════════════════════════════════ */

import { YolService } from './YolService.js';
import { veliDili } from '../core/tymm.js';

const HAL = { rahat:'Rahat geliyor', surer:'Üzerinde çalışılıyor', zor:'Zorladı' };

class ExportService {
  constructor({ storage, repo, subtype, spaced, errorPattern, anxiety }){
    this._s = storage; this._repo = repo;
    this._subtype = subtype; this._spaced = spaced;
    this._err = errorPattern; this._anx = anxiety;
  }

  _esc(s){
    return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  _csvCell(v){
    if(v == null) return '';
    const s = String(v).replace(/"/g, '""');
    if(/[",\n;]/.test(s)) return `"${s}"`;
    return s;
  }
  _toCsv(rows){
    return rows.map(r => r.map(c => this._csvCell(c)).join(',')).join('\r\n');
  }

  /** Tamamlanmış etkinlikler CSV'si */
  activitiesCsv(parent, child){
    const done = child?.completedActivities || [];
    const rows = [['ID', 'Etkinlik', 'Kategori', 'Süre (dk)', 'Öğrenme çıktıları (Maarif Modeli 2026)']];
    done.forEach(id => {
      const a = this._repo.byId?.(id) || (this._repo.all?.() || []).find(x => x.id === id);
      if(!a) return;
      rows.push([a.id, a.title, a.category, a.dur, [...(a.tymm_oo || []), ...(a.tymm_outcomes || [])].join('; ')]);
    });
    return this._toCsv(rows);
  }

  /** Tüm progress verisinin tek metin özeti */
  fullSummary(parent, child){
    const subProfile = this._subtype.profile;
    const dom = this._subtype.dominant().map(k => this._subtype.meta(k)?.ad).filter(Boolean);
    const errs = this._err.analyze(60);
    const anxHist = this._anx.getHistory();
    const lastAnx = anxHist[anxHist.length-1];
    const today = new Date().toLocaleDateString('tr-TR');
    const childName = child?.name || 'Çocuk';
    const childAge = { preschool:'Okul öncesi', grade_1:'1. sınıf', grade_2:'2. sınıf', grade_3:'3. sınıf', grade_4:'4. sınıf' }[child?.ageGroup] || '-';
    return {
      title: `ABMATO Ev Etkinlikleri Özeti — ${childName}`,
      generatedAt: today,
      child: { name: childName, ageGroup: childAge },
      parent: { name: parent?.name || 'Ebeveyn' },
      activities: {
        total: (child?.completedActivities || []).length,
      },
      konular: Object.entries(child?.ciktiOyun || {}).map(([k, d]) => { const [kod, yas] = k.split('@');
        return { kod: yas ? `${kod} · ${yas.replace('-', '–')} ay` : kod, ad: veliDili(kod, yas), n: d.n, hal: HAL[YolService.durum(child, kod, yas)] }; })
        .sort((a, b) => a.kod.localeCompare(b.kod, 'tr', { numeric: true })),
      subtype: {
        scores: subProfile.scores,
        dominant: dom,
      },
      anxiety: {
        latest: lastAnx?.score ?? null,
        trend: this._anx.getTrend(),
      },
      errorPatterns: errs.significant.map(s => ({ ad: s.ad, sayi: s.count, oneri: s.oneri })),
    };
  }

  /** İndirilebilir dosya tetikleyicisi */
  download(filename, content, mime = 'text/csv;charset=utf-8'){
    const blob = new Blob([new Uint8Array([0xEF,0xBB,0xBF]), content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
  }

  /** Yazdırılabilir HTML açar (kullanıcı tarayıcıdan PDF kaydedebilir) */
  printableReport(parent, child){
    const s = this.fullSummary(parent, child);
    const w = window.open('', '_blank');
    if(!w) return false;
    const tableErr = s.errorPatterns.length ? s.errorPatterns.map(e => `
      <tr><td>${e.ad}</td><td style="text-align:center">${e.sayi}</td><td>${e.oneri}</td></tr>
    `).join('') : '<tr><td colspan="3" style="text-align:center;color:#888">Yinelenen bir yanlış türü yok</td></tr>';
    w.document.write(`<!doctype html>
<html lang="tr"><head><meta charset="utf-8">
<title>${this._esc(s.title)}</title>
<style>
  body { font-family: 'Helvetica', sans-serif; max-width: 760px; margin: 2rem auto; padding: 0 1.5rem; color: #1a1a1a; line-height: 1.55; }
  h1 { color: #0D7A6E; border-bottom: 3px solid #0D9488; padding-bottom: .5rem; }
  h2 { color: #0D7A6E; margin-top: 1.5rem; border-left: 4px solid #0D9488; padding-left: .65rem; }
  table { width: 100%; border-collapse: collapse; margin: .8rem 0; }
  th, td { padding: .5rem .75rem; border: 1px solid #ccc; text-align: left; vertical-align: top; }
  th { background: #f0fdfa; }
  .meta { color: #666; font-size: .9rem; }
  .badge { display: inline-block; background: #ccfbf1; color: #0D7A6E; padding: .15rem .55rem; border-radius: 4px; font-size: .85rem; margin-right: .3rem; }
  @media print { body { margin: 0; } }
</style></head><body>
<h1>${this._esc(s.title)}</h1>
<p class="meta">Oluşturulma: ${s.generatedAt} · Çocuk: ${this._esc(s.child.name)} (${s.child.ageGroup}) · Ebeveyn: ${this._esc(s.parent.name)}</p>

<h2>📊 Etkinlik Özeti</h2>
<p>Tamamlanan etkinlik: <strong>${s.activities.total}</strong></p>

<h2>🧭 Okul konularının oyunları</h2>
${s.konular.length ? `<table><tr><th>Öğrenme çıktısı</th><th>Kaç kez</th><th>Son durum</th></tr>${s.konular.map(k => `<tr><td>${this._esc(k.ad)} <span class="meta">${k.kod}</span></td><td>${k.n}</td><td>${k.hal}</td></tr>`).join('')}</table>
<p class="meta">Durum, son oyunlarda ilk denemede doğru yanıtlanan soruların oranına bakar; bir değerlendirme sonucu değildir.</p>` : '<p><em>Henüz oyun kaydı yok.</em></p>'}

<h2>🎯 Takılınan alanlar</h2>
<p>${s.subtype.dominant.length ? s.subtype.dominant.map(d=>`<span class="badge">${d}</span>`).join('') : '<em>Öne çıkan bir alan yok ya da kayıt az.</em>'}</p>

<h2>🔍 Yinelenen yanlışlar (son 60 yanıt)</h2>
<table><tr><th>Yanlış türü</th><th>Sayı</th><th>Öneri</th></tr>
${tableErr}
</table>

<h2>📝 Notlar</h2>
<p style="color:#666">Bu rapor ABMATO — Anne-Baba Matematik Okulu uygulaması tarafından oluşturulmuştur. Tanı koymaz; bu özet öğretmen ve aile arasında bilgi paylaşımı amaçlıdır.</p>
<button onclick="window.print()" style="background:#0D9488;color:#fff;border:none;padding:.7rem 1.4rem;border-radius:8px;font-weight:700;cursor:pointer;font-size:1rem">🖨️ Yazdır / PDF Kaydet</button>
</body></html>`);
    w.document.close();
    return true;
  }
}

export { ExportService };
