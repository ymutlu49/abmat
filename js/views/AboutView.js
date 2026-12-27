/* ══════════════════════════════════════════════════════════
   ABMATO — AboutView
   "ABMATO hakkında / Her Çocuk Matematik Öğrenebilir platformu" tanıtım sayfası.
   Hedef: uygulamanın misyonunu (her genç öğrenen için evde
   matematik desteği) tek bir profesyonel sayfada toplamak.
══════════════════════════════════════════════════════════ */

import { BaseView } from './BaseView.js';
import { acilir } from '../core/sade.js';

export class AboutView extends BaseView {
  static render(app){
    const el = document.getElementById('about-body');
    if(!el) return;
    el.innerHTML = `
      <!-- HÇMÖ / ABMATO Hero -->
      <div style="background:var(--dolgu);color:#fff;border-radius:var(--r-lg);padding:1.6rem 1.2rem 1.4rem;margin-bottom:1rem;text-align:center;position:relative;overflow:hidden;box-shadow:0 6px 18px rgba(46,125,50,.25)">
        <div style="position:absolute;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.06);top:-90px;right:-80px"></div>
        <div style="position:absolute;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.04);bottom:-60px;left:-50px"></div>
        <div style="position:relative;z-index:1">
          <img src="./icons/acm-mark.svg" alt="ABMATO — Üçlü Kod işareti" width="96" height="96"
               style="width:96px;height:96px;border-radius:18px;background:#fff;padding:8px;margin-bottom:.7rem;box-shadow:0 4px 12px rgba(0,0,0,.18)">
          <h2 style="color:#fff;margin:0;font-size:1.35rem;letter-spacing:.02em">ABMATO</h2>
          <p style="color:#fff;font-size:.9rem;margin:.35rem 0 0;font-style:italic">“Herkes Matematik Öğrenebilir”</p>
        </div>
      </div>

      <div class="kutu"><p><strong>Geliştirenler:</strong> Prof. Dr. Yılmaz Mutlu ve Güldane Atmaca</p><p>Ücretsiz. Üyelik yok.</p>
        <p>Kayıtlar bu cihazda kalır, bize gelmez. <a href="https://abmato.com/gizlilik" target="_blank" rel="noopener">Gizlilik</a></p></div>
      ${acilir('🎯', 'Amacımız', '<p>Okul öncesi ve ilkokul çağındaki her çocuğa, zorlanana da kolay öğrenene de, evde kaygısız matematik desteği sunmak. ABMATO, Anne-Baba Matematik Okulu demektir; “Her Çocuk Matematik Öğrenebilir” platformunun ev tarafıdır.</p>')}
      ${acilir('🔬', 'Neye göre hazırlandı?', '<p>İçerik, Türkiye Yüzyılı Maarif Modeli okul öncesi ve ilkokul matematik programlarının (MEB, 2026) öğrenme çıktılarına göre düzenlendi. Bağı ABMATO ekibi kurdu; MEB onayı değildir.</p><p>Etkinliklerin yapılışında sayı duyusu ve diskalkuli araştırmalarından yararlanıldı. Kaynaklar: <a href="https://abmato.com/kaynaklar" target="_blank" rel="noopener">abmato.com/kaynaklar</a></p>')}
      ${acilir('🔒', 'Ne kaydediliyor?', '<p>Yazdıklarınız ve oyun kayıtlarınız bu cihazda kalır, bize gelmez. Sitede kaç sayfa açıldığı çerezsiz ölçülür.</p>')}

      <p style="text-align:center;font-size:var(--t-xs);color:var(--muted);margin-top:1.4rem;line-height:1.6">
        © ${new Date().getFullYear()} ABMATO · HÇMÖ
      </p>
      ${!app._canEdit() && app._auth?.needsFirstAdmin?.() ? '<button class="baglanti" style="display:block;margin:.6rem auto 0;font-size:var(--t-sm)" onclick="App._openAdminSetup()">İçerik ekibi: düzenleyici hesabı kur</button>' : ''}
    `;
  }
}
