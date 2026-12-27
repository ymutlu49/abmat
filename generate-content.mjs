/* ═══════════════════════════════════════════════════════════════
   ABMATO — İçerik Üreticisi (generate-content.mjs)
   Uygulamanın KENDİ veri modüllerinden web sayfaları üretir.
   Tek kaynak: js/data/* — uygulama güncellenince web de güncellenir.

   Üretilenler (dist/ içine):
     /maarif-modeli          → program: yaş/sınıf → öğrenme çıktısı → etkinlik
     /etkinlikler            → etkinlik kütüphanesi (filtreli)
     /etkinlikler/<id>       → her etkinliğe geniş detay sayfası
     /beceri-koprusu         → 20 küçük adım
     /sayi-sohbeti           → sohbet kartları (6 bağlam)
     /icerik                 → içerik merkezi (hub)
     /okusay                 → OkuSay öyküleri ↔ etkinlik ve oyun
     /data/konu-baglari.json → aynı bağlar, OkuSay’ın okuyacağı biçimde
   ═══════════════════════════════════════════════════════════════ */

import { islemBag } from './js/core/islem.js';
import { ETK_KAYNAK } from './js/data/etkinlik-kaynak.js';
import { malzemeDuzeyi, aramaMetni } from './js/core/etkinlik-suz.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ETK_CIZIM, altYazi } from './js/data/etkinlik-cizim.js';
import { AKADEMI, AKADEMI_BOLUM, OYKULER, okumaHtml, oykuHtml } from './js/data/akademi.js';
import { MALZEME, malzemeler } from './js/data/malzeme.js';
import { KAGIT_OYUN } from './js/data/kagit-oyun.js';
import { MALZEME_SET, SAYFA } from './malzeme-cizim.mjs';
import { ETK_DUZEY, ETK_DIKKAT } from './js/data/etkinlik-duzey.js';
import { BASAMAK, BASAMAK_TEMA, basamakDikkat, CIKARMA, ORNEK } from './js/data/basamak.js';
import { BOLUM, REHBER_SINIF, anlatKutu, rehberHtml } from './js/data/rehber.js';
import { AKSAM_SORULARI, aksamDuzeyAd } from './js/data/aksam-sorulari.js';
import { YAZ, YAZ_SINIF, YAZ_DAYANAK, yazYas } from './js/data/yaz.js';
import { TATIL } from './js/data/tatil.js';
import * as DRN from './js/data/derin.js';
import { ANLAR, AN_SURE } from './js/data/anlar.js';
import { sorulacak, yanitRehberi } from './js/data/etk-sor.js';
import { BAK, GIRIS, OYNA, NOT, YARDIMLA, birinciUst, birinciAlt } from './js/data/birinci.js';
import * as DK from './js/data/diskalkuli.js';
import { ACTIVITIES } from './js/data/activities.js';
import { OYUN } from './js/data/oyunlar.js';
import { ACIK, OYKU, oykuAdres, oykuler } from './js/data/okusay.js';
import { mesajlar, HATIRLATMA, ATOLYE, SIRA } from './ogretmen-icerik.mjs';
import { okumaPaketleri, okumaHub, okumaSayfa } from './okuma-formu.mjs';
import { SINIF_TUR } from './js/data/problem.js';
import { SB_MODULLER, SB_BOLUM_META } from './js/skill-bridge/data.js';
import { MATH_TALK_CONTEXTS, MATH_TALK_EXTENDED } from './js/data/math-talk-extended.js';
import { HOME_TRAJ } from './js/data/home-trajectory.js';
import { ACT_TRAJ } from './js/data/activity-trajectory.js';
import { BASAMAK_PROG } from './js/data/basamak-program.js';
import {
  OO_YASLAR, unitsByGrade, getOutcomesByAge, getOutcomesByGrade, getOutcomeByCode, activitiesForOutcome,
  ooBilesen, veliDili, programLink, temaAdi, TRAJ_PROG, programKodlari, ICERIK_PROG, bagCoz, bilesenListesi, kodBilesen, etkinlikHarfleri,
} from './js/core/tymm.js';
import { yasaGore } from './js/core/yasa-gore.js';

const SITE = 'https://abmato.com';

// Etkinlik ↔ basamak (ACT_TRAJ) yardımcıları
const activitiesForTraj = (key) => ACTIVITIES
  .filter((a) => ACT_TRAJ[a.id] && ACT_TRAJ[a.id].traj.some((t) => t.traj === key))
  .sort((a, b) => ((ACT_TRAJ[a.id].primary === key ? 0 : 1) - (ACT_TRAJ[b.id].primary === key ? 0 : 1)));
const lvlLabel = (lv) => (lv && lv.length && lv[1] != null && lv[1] !== lv[0]) ? `${lv[0]}–${lv[1]}. basamak` : `${lv[0]}. basamak`;

const CAT = {
  number_sense:  { ad: 'Sayı & İşlem',        emoji: '🔢' },
  geometry:      { ad: 'Geometri',            emoji: '🔺' },
  measurement:   { ad: 'Ölçme',               emoji: '📏' },
  patterns:      { ad: 'Örüntü & Cebir',      emoji: '🔄' },
  problem_solving:{ ad: 'Problem Kurma',      emoji: '💡' },
  daily_life:    { ad: 'Günlük Hayat',        emoji: '🏠' },
  spatial_reasoning:{ ad: 'Uzamsal Düşünme',  emoji: '🧩' },
  kitchen:       { ad: 'Mutfak Lab',          emoji: '🍳' },
  market:        { ad: 'Market Matematiği',   emoji: '🛒' },
  time:          { ad: 'Zaman & Planlama',    emoji: '⏰' },
  game:          { ad: 'Aile Oyunları',       emoji: '🎲' },
  nature:        { ad: 'Doğa & Açık Hava',    emoji: '🌿' },
};
const AGE = { preschool: 'Okul Öncesi', grade_1: '1. Sınıf', grade_2: '2. Sınıf', grade_3: '3. Sınıf', grade_4: '4. Sınıf' };
const DIFF = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };

const escH = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => escH(s).replace(/"/g, '&quot;');

/* HTML sayfa kabuğu — build-site.mjs ortak parçaları enjekte eder */
function page({ title, desc, canonical, body, jsonld, crumb, bas = '' }) {
  return islemBag(`<!DOCTYPE html>
<html lang="tr">
<head>
<title>${escA(title)}</title>
<meta name="description" content="${escA(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escA(title)}">
<meta property="og:description" content="${escA(desc)}">
<meta property="og:url" content="${canonical}">
${bas}${jsonld ? `<script type="application/ld+json">${jsonld}</script>\n` : ''}<!--#head-->
</head>
<body>
<a class="skip-link" href="#main">İçeriğe geç</a>
<!--#header-->
<main id="main">
${body}
</main>
<!--#footer-->
</body>
</html>`);
}

/** ['grade_1','grade_2'] → "1–2. sınıf"; ardışık olmayanlar tek tek yazılır */
const yasOzet = (gs) => {
  const n = gs.filter((g) => g.startsWith('grade_')).map((g) => +g.slice(6)).sort();
  const ardisik = n.length > 1 && n[n.length - 1] - n[0] === n.length - 1;
  const s = n.length ? (ardisik ? `${n[0]}–${n[n.length - 1]}` : n.join(', ')) + '. sınıf' : '';
  return [gs.includes('preschool') ? 'Okul öncesi' : '', s].filter(Boolean).join(', ');
};

/* ── ETKİNLİKLER: kütüphane (filtreli) ───────────────────────── */
function activitiesIndex() {
  const cards = ACTIVITIES.map((a) => {
    const text = escA(aramaMetni(a));
    const ages = a.ageGroups.join(' ');
    const at = ACT_TRAJ[a.id];
    const trajKeys = at ? at.traj.map((t) => t.traj).join(' ') : '';
    return `<div class="ac-card-wrap" data-cat="${a.category}" data-age="${ages}" data-traj="${trajKeys}" data-dur="${a.dur}" data-mlz="${malzemeDuzeyi(a)}" data-text="${text}">
      <a class="ac-card" href="/etkinlikler/${a.id}">
        <span class="ac-emoji" aria-hidden="true">${a.emoji}</span>
        <span class="ac-cat">${escH(CAT[a.category]?.ad || a.category)}</span>
        <h2>${escH(a.title)}</h2>
        <p>${escH(a.desc)}</p>
        <div class="ac-meta">${yasOzet(a.ageGroups)} · ${a.dur} dk${malzemeDuzeyi(a) ? '' : ' · malzemesiz'}</div>
      </a>
      <a class="ac-pdf" href="/etkinlikler/${a.id}.pdf" download title="Bu etkinliği PDF indir" aria-label="PDF indir">PDF</a>
    </div>`;
  }).join('\n');

  const catButtons = Object.entries(CAT).map(([k, v]) =>
    `<button type="button" class="fchip" data-filter-cat="${k}">${v.emoji} ${escH(v.ad)}</button>`).join('');
  // Konular, Maarif Modeli’nin dört temasına göre gruplanır
  const trajOptions = BASAMAK_TEMA.map(([tema, konular]) => `<optgroup label="${escA(temaAdi(`MAT.1.${tema}`))}">${konular.map((k) => `<option value="${k}">${escH(BASAMAK[k][1])}</option>`).join('')}</optgroup>`).join('');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Etkinlikler</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>${ACTIVITIES.length} etkinlik</h1>
        <p class="lead">Çoğu evdeki malzemelerle, 5–20 dakikada yapılır. Her birinde adımlar, sorabileceğiniz sorular ve okuldaki karşılığı var. PDF düğmesi yazdırılabilir kartı indirir.</p>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:1.5rem">
    <div class="container">
      <div class="filterbar">
        <input type="search" id="ac-search" class="fsearch" placeholder="Etkinlik ya da malzeme ara" aria-label="Etkinlik ara">
        <div class="fchips" role="group" aria-label="Yaş">
          <span class="fchips-label">Yaş</span>
          <button type="button" class="fchip fchip-age is-active" data-filter-age="all">Tümü</button>
          <button type="button" class="fchip fchip-age" data-filter-age="preschool">Okul Öncesi</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_1">1. Sınıf</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_2">2. Sınıf</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_3">3. Sınıf</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_4">4. Sınıf</button>
        </div>
        <div class="fchips" role="group" aria-label="Kolay bul">
          <span class="fchips-label">Kolay bul</span>
          <button type="button" class="fchip" data-hizli="sure" aria-pressed="false">10 dakikaya kadar</button>
          <button type="button" class="fchip" data-hizli="mlz0" aria-pressed="false">Malzemesiz</button>
          <button type="button" class="fchip" data-hizli="mlz1" aria-pressed="false">Kâğıt kalem yeter</button>
          <button type="button" class="fchip" data-hizli="kardes" aria-pressed="false" aria-controls="ac-kardes">Kardeşlerle</button>
        </div>
        <div class="fchips" id="ac-kardes" role="group" aria-label="Kardeşinin yaşı" hidden>
          <span class="fchips-label">Kardeşi</span>
          ${[['preschool', 'Okul Öncesi'], ['grade_1', '1. Sınıf'], ['grade_2', '2. Sınıf'], ['grade_3', '3. Sınıf'], ['grade_4', '4. Sınıf']].map(([k, ad]) => `<button type="button" class="fchip" data-filter-kardes="${k}">${ad}</button>`).join('')}
        </div>
        <details class="suz"><summary>Konuya göre daralt</summary><div>
        <div class="fchips" role="group" aria-label="Tür">
          <span class="fchips-label">Tür</span>
          <button type="button" class="fchip is-active" data-filter-cat="all">Tümü</button>
          ${catButtons}
        </div>
        <div class="fchips">
          <label class="fchips-label" for="ac-traj">Matematik konusu</label>
          <select id="ac-traj">
            <option value="all">Bütün konular</option>
            ${trajOptions}
          </select>
        </div>
        </div></details>
      </div>
      <p class="muted mt-2" id="ac-count" aria-live="polite"></p>
      <div class="ac-grid" id="ac-grid">
${cards}
      </div>
      <p class="text-center mt-3"><button type="button" class="btn btn-ghost" id="ac-more" hidden>Daha fazla göster</button></p>
      <p class="muted text-center mt-4" id="ac-empty" style="display:none">Bu filtreye uygun etkinlik bulunamadı.</p>
    </div>
  </section>

  <section class="section section--raised">
    <div class="container cta-band">
      <div class="card">
        <h2>Uygulamada sizin için seçilir</h2>
        <p class="mt-2">Uygulamada yaşa göre otomatik öneri, ilerleme takibi ve haftalık plan da var — ücretsiz.</p>
        <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/beceri-koprusu">Beceri Köprüsü</a></div>
      </div>
    </div>
  </section>

  <script>
  (function(){
    var grid=document.getElementById('ac-grid'), cards=[].slice.call(grid.querySelectorAll('.ac-card-wrap'));
    var search=document.getElementById('ac-search'), count=document.getElementById('ac-count'), empty=document.getElementById('ac-empty');
    var trajSel=document.getElementById('ac-traj');
    var cat='all', age='all', traj='all', limit=24, more=document.getElementById('ac-more');
    var H={}, kardes='';
    function sade(s){ return (s||'').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, function(h){ return 'cgiosuaiu'['çğıöşüâîû'.indexOf(h)]; }); }
    document.querySelectorAll('[data-hizli]').forEach(function(b){ b.addEventListener('click', function(){
      var k=b.getAttribute('data-hizli'); H[k]=!H[k];
      if(H[k] && k==='mlz0') H.mlz1=false; if(H[k] && k==='mlz1') H.mlz0=false;
      document.querySelectorAll('[data-hizli]').forEach(function(x){ var v=!!H[x.getAttribute('data-hizli')]; x.classList.toggle('is-active', v); x.setAttribute('aria-pressed', v); });
      document.getElementById('ac-kardes').hidden=!H.kardes; limit=24; apply(); }); });
    function apply(){
      var q=sade(search.value).trim().split(/\\s+/), n=0;
      cards.forEach(function(c){
        var okCat = cat==='all' || c.getAttribute('data-cat')===cat;
        var okAge = age==='all' || c.getAttribute('data-age').split(' ').indexOf(age)>-1;
        var okTraj = traj==='all' || (c.getAttribute('data-traj')||'').split(' ').indexOf(traj)>-1;
        var A = c.getAttribute('data-age').split(' ');
        var okText = q.every(function(x){ return c.getAttribute('data-text').indexOf(x)>-1; });
        var okHiz = (!H.sure || +c.getAttribute('data-dur')<=10) && (!H.mlz0 || c.getAttribute('data-mlz')==='0') && (!H.mlz1 || c.getAttribute('data-mlz')<'2') && (!H.kardes || kardes==='' || A.indexOf(kardes)>-1);
        var show = okCat && okAge && okTraj && okText && okHiz;
        if(show) n++;
        c.style.display = show && n<=limit ? '' : 'none';
      });
      var p=new URLSearchParams(), y=location.pathname;
      if(age!=='all') p.set('yas', age); if(cat!=='all') p.set('konu', cat); if(traj!=='all') p.set('yol', traj); if(search.value.trim()) p.set('ara', search.value.trim());
      ['sure','mlz0','mlz1','kardes'].forEach(function(k){ if(H[k]) p.set(k, k==='kardes' && kardes ? kardes : '1'); }); if(limit>24) p.set('n', limit);
      try{ history.replaceState(history.state, '', y + (p.toString() ? '?'+p : '') + location.hash); }catch(e){}
      count.textContent = n + ' etkinlik'; more.hidden = n<=limit; more.textContent = 'Daha fazla göster ('+(n-limit)+')';
      empty.style.display = n? 'none':'block';
    }
    function bind(sel, set){
      document.querySelectorAll(sel).forEach(function(b){
        b.addEventListener('click', function(){
          document.querySelectorAll(sel).forEach(function(x){x.classList.remove('is-active')});
          b.classList.add('is-active'); set(b); limit=24; apply();
        });
      });
    }
    bind('[data-filter-cat]', function(b){ cat=b.getAttribute('data-filter-cat'); });
    bind('[data-filter-kardes]', function(b){ kardes=b.getAttribute('data-filter-kardes'); });
    bind('[data-filter-age]', function(b){ age=b.getAttribute('data-filter-age'); });
    if(trajSel)trajSel.addEventListener('change', function(){ traj=trajSel.value; apply(); });
    search.addEventListener('input', function(){ limit=24; apply(); }); more.addEventListener('click', function(){ limit+=24; apply(); });
    /* Geri dönünce aynı süzgeç: seçimler adresten okunur, cihaza bir şey yazılmaz. */
    (function(){
      var q=new URLSearchParams(location.search);
      function sec(ad, v){ var b=v && [].filter.call(document.querySelectorAll('['+ad+']'), function(x){ return x.getAttribute(ad)===v; })[0]; if(b){ document.querySelectorAll('['+ad+']').forEach(function(x){ x.classList.toggle('is-active', x===b); }); return v; } }
      age=sec('data-filter-age', q.get('yas'))||age; cat=sec('data-filter-cat', q.get('konu'))||cat; kardes=sec('data-filter-kardes', q.get('kardes'))||kardes;
      if(trajSel && q.get('yol')){ trajSel.value=q.get('yol'); if(trajSel.value) traj=trajSel.value; else trajSel.value='all'; }
      if(cat!=='all'||traj!=='all') document.querySelector('.suz').open=true;
      search.value=q.get('ara')||''; limit=Math.min(480, Math.max(24, +q.get('n')||24));
      document.querySelectorAll('[data-hizli]').forEach(function(x){ var k=x.getAttribute('data-hizli'); H[k]=q.has(k); x.classList.toggle('is-active', H[k]); x.setAttribute('aria-pressed', H[k]); });
      document.getElementById('ac-kardes').hidden=!H.kardes;
    })(); apply();
  })();
  </script>`;

  return page({
    title: 'Etkinlik Kütüphanesi — Evde Matematik Etkinlikleri | ABMATO',
    desc: 'Okul öncesi ve ilkokul için Maarif Modeli programlarıyla ilişkilendirilmiş evde matematik etkinlikleri. Yaşa ve konuya göre süzün; malzeme, adımlar ve ipuçlarıyla.',
    canonical: SITE + '/etkinlikler',
    body,
  });
}

/* ── MAARİF MODELİ (2026) ────────────────────────────────────── */
const ACT_BY_ID = new Map(ACTIVITIES.map((a) => [a.id, a]));
const yasAd = (y) => y.replace('-', '–') + ' ay';
const PROG_SAYFA = [
  { slug: 'okul-oncesi', ad: 'Okul öncesi' },
  ...[1, 2, 3, 4].map((g) => ({ slug: `${g}-sinif`, ad: `${g}. sınıf`, g })),
];
const ciktiHref = (code, y = '60-72') => code.startsWith('MAB')
  ? `/maarif-modeli/okul-oncesi#${code}-${y}` : `/maarif-modeli/${code[4]}-sinif#${code}`;
const PROG_NOT = `<p class="muted mt-3" style="font-size:.9rem">Resmî metinler: MEB, <a href="https://tegm.meb.gov.tr/meb_iys_dosyalar/2026_09/6aa835279ca66960762489_Okul_%C3%96ncesi_EP_TTKB.pdf" rel="noopener">Okul Öncesi Eğitim Programı (2026)</a> ve <a href="https://tymm.meb.gov.tr/assets/pdf/ilkokul-matematik-dersi_20260902_111356_122.pdf" rel="noopener">İlkokul Matematik Dersi Öğretim Programı (2026)</a>. Aile diliyle yazılan anlatımlar ve etkinliklerle kurulan bağ ABMATO ekibine aittir; MEB onayı değildir.</p>`;
const etkLink = (id) => { const a = ACT_BY_ID.get(id); return `<a class="tag" href="/etkinlikler/${id}" style="text-decoration:none;font-size:.88rem;padding:.4rem .7rem">${a.emoji} ${escH(a.title)}</a>`; };

const oyunHref = (code, y) => `/app/#oyun=${code}${y ? '@' + y : ''}`;
const oyunLink = (code, y, yanlis) => yanlis ? `<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="/app/#yanlis=${yanlis}">🎮 Beş soruyla çalış</a>` : OYUN[code] ? `<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="${oyunHref(code, y)}">🎮 Oyunu aç: ${escH(OYUN[code].ad)}</a>` : '';
const masaLink = (y) => `<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="/app/#masa=${y}">🧮 Masada göster</a>`;
/** Aynı ekibin öykü sitesi OkuSay: konunun öyküsü. 🔒 olanlar OkuSay hesabı ister. */
const oykuLink = (x, sinif = '', oz = '') => `<a${sinif ? ` class="${sinif}"` : ''}${oz} href="${oykuAdres(x)}" rel="noopener">📖 ${escH(x.acik ? ACIK[x.acik][1] : x.ad)}${x.acik ? '' : ' <span role="img" aria-label="OkuSay hesabı ister">🔒</span>'}</a>`;
/** Bir öğrenme çıktısı: oyunu, programdaki metni ve her süreç bileşeninin etkinlikleri */
function cikti(o, y) {
  const acts = activitiesForOutcome(o.code, y), B = bilesenListesi(o.code, y);
  const harf = new Map(acts.map((x) => [x.id, etkinlikHarfleri(x.id, o.code, y)])), oyku = oykuler(o.code, y);
  return `<details class="acc" id="${o.code}${y ? '-' + y : ''}"><summary><span>${escH(veliDili(o.code, y))} <span class="muted" style="font-weight:600">· ${acts.length} etkinlik, 1 oyun</span></span></summary>
      <div class="acc-body">
        <p class="flex wrap gap">${oyunLink(o.code, y)}${y || !DRN.derinVar(o.code) ? '' : `<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="/derine-inme/${o.code[4]}-sinif#${o.code}">🐳 Derine inme soruları</a>`}</p>
        ${anlatKutu(o.code, masaLink)}
        <p class="mt-3"><strong>${o.code}</strong> ${escH(o.title)}</p>
        ${B.length ? B.map((b) => `<p class="mt-3">${b.harf}) ${escH(b.metin)}</p><div class="flex wrap gap mt-2">${acts.filter((x) => (harf.get(x.id) || []).includes(b.harf)).map((x) => etkLink(x.id)).join('')}</div>`).join('')
    : `<div class="flex wrap gap mt-2">${acts.map((x) => etkLink(x.id)).join('')}</div>`}
        ${oyku.length ? `<p class="mt-3 oyku"><a href="/okusay">OkuSay</a>’da öyküsü: ${oyku.map((x) => oykuLink(x)).join(' · ')}</p>` : ''}
      </div></details>`;
}
/** Etkinlik dışındaki içeriklerin (modül, soru) program bağı */
const bagListe = (prog) => `<ul class="prose">${bagCoz(prog).map(({ kod, yas, harf }) => `<li>${escH(veliDili(kod, yas))} <a href="${ciktiHref(kod, yas)}" style="white-space:nowrap">${yas ? yasAd(yas) : kod[4] + '. sınıf'} · ${kod}</a>${harf.length ? `<br><span class="muted" style="font-size:.88rem">${bilesenListesi(kod, yas).filter((b) => harf.includes(b.harf)).map((b) => `${b.harf}) ${escH(b.metin)}`).join(' ')}</span>` : ''}<br><a href="${oyunHref(kod, yas)}">🎮 Oyunu aç</a></li>`).join('')}</ul>`;
function maarifSayfa(p) {
  const nav = PROG_SAYFA.map((x) => `<a class="btn ${x === p ? 'btn-primary' : 'btn-ghost'}" href="/maarif-modeli/${x.slug}"${x === p ? ' aria-current="page"' : ''}>${x.ad}</a>`).join('');
  const bolumler = p.g
    ? unitsByGrade(p.g).map((u) => `<div class="mt-4"><h2 style="font-size:1.35rem">${u.no}. ${u.ad} <span class="muted" style="font-size:.95rem;font-weight:600">· ${u.saat} ders saati</span></h2><div class="mt-2">${u.outcomes.map((o) => cikti(o)).join('')}</div></div>`).join('')
    : OO_YASLAR.map((y) => `<div class="mt-4"><h2 style="font-size:1.35rem">${yasAd(y)}</h2><div class="mt-2">${getOutcomesByAge(y).map((o) => cikti(o, y)).join('')}</div></div>`).join('');
  const n = p.g ? getOutcomesByGrade(p.g).length : 13;
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/maarif-modeli">Maarif Modeli</a> › ${p.ad}</nav>
      <div class="section-head" style="margin:1rem 0 0">
        <h1>${p.ad} matematik programı ve evde destek</h1>
        <p class="lead">${n} öğrenme çıktısı, aile diliyle. Birini açın; programdaki metni ve evde yapabileceğiniz etkinlikleri ve oyununu görün.</p>
      </div>
      <nav class="flex wrap gap mt-3" aria-label="Yaş ve sınıf">${nav}</nav>
    </div>
  </section>
  <section class="section" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    <p class="muted">${p.g ? 'Temalar programdaki işleniş sırasındadır; öğretmeniniz farklı bir sıra izleyebilir.' : 'Her çocuk kendi hızında ilerler. Bunlar bir sınav listesi değildir.'}</p>
    ${bolumler}
    ${PROG_NOT}
  </div></section>`;
  return page({
    title: `${p.ad} Matematik Programı (Maarif Modeli) ve Ev Etkinlikleri | ABMATO`,
    desc: `Maarif Modeli ${p.ad.toLocaleLowerCase('tr')} matematik programındaki ${n} öğrenme çıktısı, aile diliyle anlatımı ve her biri için evde yapılacak etkinlikler.`,
    canonical: `${SITE}/maarif-modeli/${p.slug}`,
    body,
  });
}
function maarifHub() {
  const kart = PROG_SAYFA.map((p) => {
    const n = p.g ? getOutcomesByGrade(p.g).length : 13;
    const e = ACTIVITIES.filter((a) => a.ageGroups.includes(p.g ? `grade_${p.g}` : 'preschool')).length;
    return `<a class="card card-hover" href="/maarif-modeli/${p.slug}"><h2 style="font-size:1.3rem">${p.ad}</h2><p>${n} öğrenme çıktısı, her biri için bir oyun · ${e} etkinlik</p><p class="muted">${p.g ? unitsByGrade(p.g).length + ' bölüm, işleniş sırasıyla' : '36–48, 48–60 ve 60–72 ay ayrı ayrı'}</p></a>`;
  }).join('\n');
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › Maarif Modeli</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Okulda ne öğreniliyor, evde ne yapabilirsiniz?</h1>
        <p class="lead">Türkiye Yüzyılı Maarif Modeli’nin okul öncesi ve ilkokul matematik programları, aile diliyle. Her öğrenme çıktısının yanında evde yapılacak etkinlikler ve kısa bir oyun var.</p>
      </div>
    </div>
  </section>
  <section class="section"><div class="container">
    <div class="grid grid-3">${kart}</div>
    <div class="note note--green mt-4" style="max-width:820px"><span class="ni" aria-hidden="true">🧭</span><div><strong>Nasıl kullanılır?</strong> Sınıfı açın, okulda işlenen temayı bulun, bir etkinlik seçin. Ayrıntısını sınıf öğretmeninize sorabilirsiniz.</div></div>
    <p class="mt-3" style="max-width:820px">Program, o yaşta ya da sınıfta beklenen öğrenmeyi anlatır. <a href="/evde-destek">Evde Destek</a> ise çocuğun şu an hangi basamakta olduğunu anlamaya yarar. Çocuğunuz zorlanıyorsa sınıf düzeyinden değil, bulunduğu basamaktan başlayın.</p>
    <div style="max-width:820px">${PROG_NOT}</div>
  </div></section>`;
  return page({
    title: 'Maarif Modeli Matematik Programı ve Ev Etkinlikleri | ABMATO',
    desc: 'Türkiye Yüzyılı Maarif Modeli okul öncesi ve ilkokul matematik öğrenme çıktıları, aile diliyle anlatımı ve evde yapılacak etkinlikler.',
    canonical: SITE + '/maarif-modeli',
    body,
  });
}
/** Önce öykü, sonra evde: OkuSay öyküleri ile ABMATO etkinlik ve oyunları aynı öğrenme çıktısında buluşur */
function okusaySayfa() {
  const sAd = (x) => PROG_SAYFA.find((p) => (p.g ? String(p.g) : 'oo') === x.s).ad;
  const kart = OYKU.filter((x) => x.acik).map((x) => `<section class="card"><h2 style="font-size:1.2rem"><span aria-hidden="true">${ACIK[x.acik][0]}</span> ${ACIK[x.acik][1]} <span class="muted" style="font-size:.9rem;font-weight:600">${sAd(x)}</span></h2>
      <p class="flex wrap gap mt-2"><a class="btn btn-primary" href="${oykuAdres(x)}" rel="noopener">📖 Oku</a><a class="btn btn-ghost" href="/etkinlikler/${x.etk[0]}">🏠 Yap</a><a class="btn btn-ghost" href="${oyunHref(x.kod, x.yas)}">🎮 Oyna</a></p></section>`).join('');
  const liste = PROG_SAYFA.map((p) => { const L = OYKU.filter((x) => x.s === (p.g ? String(p.g) : 'oo') && !x.acik);
    return `<details class="acc"><summary><span>${p.ad} <span class="muted" style="font-weight:600">· ${L.length} öykü</span></span></summary><div class="acc-body"><ul class="prose">${L.map((x) => `<li><a href="${ciktiHref(x.kod, x.yas || undefined)}">${escH(x.ad)}</a></li>`).join('')}</ul></div></details>`; }).join('');
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › OkuSay öyküleri</nav>
      <div class="section-head" style="margin:1rem 0 0">
        <h1>Önce öykü, sonra evde</h1>
        <p class="lead">OkuSay, aynı ekibin ailece okunan matematik öyküleri. Bu dördü herkese açık.</p>
      </div>
    </div>
  </section>
  <section class="section" style="padding-block:1.6rem 2.4rem"><div class="container container--narrow">
    <div class="grid grid-2">${kart}</div>
    <h2 class="mt-4" style="font-size:1.3rem">Öteki konular</h2>
    <p class="muted mt-1">Konuyu açın: evde yapacağınız etkinlik ve oyun orada. Öyküsü OkuSay hesabı ister; hesabı OkuSay ekibi açar, ücret alınmaz.</p>
    <div class="mt-2">${liste}</div>
  </div></section>`;
  return page({
    title: 'OkuSay Öyküleri ve Ev Etkinlikleri | ABMATO',
    desc: 'Ailece okunan matematik öyküleri ve her öykünün evde yapılacak etkinliği ile oyunu. Okul öncesi ve ilkokul, Maarif Modeli öğrenme çıktılarına göre.',
    canonical: SITE + '/okusay',
    body,
  });
}
/** OkuSay ve ekibin öteki siteleri için: öğrenme çıktısı → konu sayfası, oyun, seçilmiş etkinlikler */
const konuBaglari = () => ({
  aciklama: 'Ortak anahtar, Türkiye Yüzyılı Maarif Modeli matematik programındaki öğrenme çıktısının kodudur. Eşleme ABMATO ekibine aittir; MEB onayı değildir.',
  konular: OYKU.map((x) => ({
    okusay: x.ad, sinif: x.s === 'oo' ? null : +x.s, yas: x.yas, kod: x.kod, konu: veliDili(x.kod, x.yas || undefined),
    sayfa: SITE + ciktiHref(x.kod, x.yas || undefined), oyun: { ad: OYUN[x.kod].ad, url: SITE + oyunHref(x.kod, x.yas) },
    etkinlikler: x.etk.map((id) => { const a = ACT_BY_ID.get(id); return { id, ad: a.title, dk: a.dur, url: SITE + '/etkinlikler/' + id }; }),
  })),
});
/** Kod listesini aile diliyle, programdaki yerine bağlı satırlara çevirir */
const kodListesi = (kodlar) => kodlar.map((k) => `<li>${escH(veliDili(k))} <a href="${ciktiHref(k)}" style="white-space:nowrap">${k.startsWith('MAB') ? 'Okul öncesi' : k[4] + '. sınıf'} · ${k}</a></li>`).join('');

/** Etkinlik sayfasındaki program bölümü */
function etkinlikProgram(a) {
  const l = programLink(a.id);
  if (!l) return '';
  const satirlar = [];
  const bilOz = (k) => { const h = etkinlikHarfleri(a.id, k) || [], B = bilesenListesi(k).filter((b) => h.includes(b.harf)); return B.length ? `<br><span class="muted" style="font-size:.88rem">${B.map((b) => `${b.harf}) ${escH(b.metin)}`).join(' ')}</span>` : ''; };
  for (const [y, L] of Object.entries(l.oo)) {
    satirlar.push([yasAd(y), [...new Set(L.map((x) => x.code))].map((k) => `<li>${escH(veliDili(k, y))} <a href="${ciktiHref(k, y)}">${k}</a><br><span class="muted" style="font-size:.88rem">${L.filter((x) => x.code === k).map((x) => `${x.harf}) ${escH(ooBilesen(k, y, x.harf))}`).join(' ')}</span><br><a href="${oyunHref(k, y)}">🎮 Oyunu aç</a></li>`).join('')]);
  }
  for (const s of [1, 2, 3, 4]) {
    const li = (k, ek) => `<li>${escH(veliDili(k))} <a href="${ciktiHref(k)}">${k}</a>${ek}${bilOz(k)}<br><a href="${oyunHref(k)}">🎮 Oyunu aç</a></li>`;
    const f = (L) => L.filter((k) => k.startsWith(`MAT.${s}.`));
    const html = f(l.ana).map((k) => li(k, '')).join('') + f(l.destek).map((k) => li(k, ' <span class="muted">(destekler)</span>')).join('')
      + l.kopru.filter((k) => k.sinif === s).map(({ code }) => { const h = getOutcomeByCode(code).grade; return li(code, ` <span class="muted">(${h}. sınıf konusu${h > s ? 'na hazırlık' : 'nun tekrarı'})</span>`); }).join('');
    if (html) satirlar.push([`${s}. sınıf`, html]);
  }
  return `<div class="card mt-4"><h3>Okuldaki karşılığı</h3>
        ${satirlar.map(([ad, html]) => `<details class="mt-2"${satirlar.length < 3 ? ' open' : ''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:800;color:var(--green-d)">${ad} ▾</summary><ul class="prose">${html}</ul></details>`).join('')}
        <p class="muted mt-2" style="font-size:.85rem"><a href="/maarif-modeli">Maarif Modeli programları</a> (MEB, 2026). Bağı ABMATO ekibi kurmuştur; MEB onayı değildir.</p></div>`;
}

/* ── ETKİNLİK DETAY ──────────────────────────────────────────── */
function activityDetail(a, prev, next) {
  const c = CAT[a.category] || { ad: a.category, emoji: '' };
  const chips = [
    `<span class="pill">${c.emoji} ${escH(c.ad)}</span>`,
    `<span class="pill">${yasOzet(a.ageGroups)}</span>`,
    `<span class="pill">${a.dur} dakika</span>`,
    a.difficulty ? `<span class="pill">Zorluk: ${(DIFF[a.difficulty] || a.difficulty).toLocaleLowerCase('tr-TR')}</span>` : '',
  ].filter(Boolean).join(' ');

  const steps = a.steps.map((s, i) => `<div class="step"><div class="step__n">${i + 1}</div><div><p>${escH(s)}</p></div></div>`).join('\n');
  const materials = (a.materials || []).map((m) => `<li>${escH(m)}</li>`).join('');
  const at = ACT_TRAJ[a.id];
  const trajSection = at ? `<div class="note mt-3"><span class="ni" aria-hidden="true">🎯</span><div><strong>Hangi konuda işe yarar?</strong> ${at.traj.map((t) => `<a href="/evde-destek/${t.traj}" style="font-weight:600;">${escH(BASAMAK[t.traj][1])}, ${lvlLabel(t.levels)}</a>`).join(' · ')}. Kolay ya da zor gelirse <a href="/evde-destek/${at.primary}">bir önceki, bir sonraki basamağa bakın →</a></div></div>` : '';

  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: a.title,
    description: a.desc,
    totalTime: `PT${a.dur}M`,
    inLanguage: 'tr',
    supply: (a.materials || []).map((m) => ({ '@type': 'HowToSupply', name: m })),
    step: a.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })),
  });

  const body = `
  <article class="section" style="padding-top:1.6rem">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/etkinlikler">Etkinlikler</a> › ${escH(a.title)}</nav>
      <div style="font-size:3.4rem;margin:1rem 0 .3rem" aria-hidden="true">${a.emoji}</div>
      <h1>${escH(a.title)}</h1>
      <p class="lead mt-2">${escH(a.desc)}</p>
      <div class="flex wrap gap mt-3">${chips}</div>
      <div class="bunu-sor mt-3"><small>Bunu sorun</small><p>${escH(sorulacak(a))}</p></div>

      ${((L) => L.length ? `<div class="card mt-4 yasa-gore"><h2 style="font-size:1.1rem">Yaşa göre</h2>${L.map((x) => `<p class="mt-2">${x.et ? `<strong>${escH(x.et)}:</strong> ` : ''}${escH(x.metin)}</p>`).join('')}</div>` : '')(yasaGore(programLink(a.id)?.uyarla))}
      <div class="grid grid-2 mt-4" style="align-items:start">
        <div class="card">
          <h2 class="h3">Gerekenler</h2>
          ${materials ? `<ul class="prose mt-2">${materials}</ul>` : '<p class="muted mt-2">Özel malzeme gerekmez.</p>'}
          ${ETK_DIKKAT[a.id] ? `<p class="note note--amber mt-2"><b>Dikkat:</b> ${escH(ETK_DIKKAT[a.id])}</p>` : ''}
          ${a.sesAlt ? `<div class="note note--green mt-3"><span class="ni" aria-hidden="true">♻️</span><div><strong>Şöyle de olur:</strong> ${escH(a.sesAlt)}</div></div>` : ''}
          ${malzemeler(a.id).length ? `<p class="mt-3" style="font-weight:700">Yazdırıp kullanın</p><ul class="prose">${malzemeler(a.id).map((k) => `<li><a href="/malzemeler/${k}.pdf">${MALZEME[k].ikon} ${MALZEME[k].ad} (PDF)</a></li>`).join('')}</ul>` : ''}
        </div>
        <div class="card">
          <h2 class="h3">Nasıl yapılır?</h2>
          ${ETK_CIZIM[a.id] ? (([c, y]) => `<figure class="etk-cizim">${c}<figcaption>${escH(altYazi(y))}</figcaption></figure>`)(ETK_CIZIM[a.id]()) : ''}
          <div class="steps mt-2">${steps}</div>
        </div>
      </div>

      <div class="note note--amber mt-4"><span class="ni" aria-hidden="true">💡</span><div><strong>İpucu:</strong> ${escH(a.tip)}</div></div>

      ${ETK_DUZEY[a.id] ? `<div class="grid grid-2 mt-3"><div class="card"><h2 style="font-size:1.1rem">Zor geldiyse</h2><p class="mt-2">${escH(ETK_DUZEY[a.id][0])}</p></div><div class="card"><h2 style="font-size:1.1rem">Kolay geldiyse</h2><p class="mt-2">${escH(ETK_DUZEY[a.id][1])}</p></div></div>` : ''}

      <div class="card mt-3"><h2 style="font-size:1.1rem">Yanıt verince</h2><ul class="prose mt-2">${yanitRehberi(a.ageGroups.every((g) => g === 'preschool')).map(([ne, soz, not]) => `<li><strong>${ne}</strong> “${soz}” ${not}</li>`).join('')}</ul></div>

      ${etkinlikProgram(a)}
      ${trajSection}

      <div class="hero-cta mt-4">
        <a class="btn btn-ghost btn-lg" href="/etkinlikler/${a.id}.pdf" download><span aria-hidden="true">⬇</span> PDF olarak indir</a>
        <a class="btn btn-primary btn-lg" href="/app/#etkinlik=${a.id}">Uygulamada aç →</a>
        <a class="btn btn-ghost btn-lg" href="/etkinlikler" data-liste>← Tüm etkinlikler</a>
      </div>
      <p class="muted mt-2" style="font-size:.85rem">Yazdırılabilir A4 etkinlik kartı — malzeme, adımlar ve ipucu tek sayfada.</p>
      ${ETK_KAYNAK[a.id] ? `<p class="muted mt-2" style="font-size:.85rem;overflow-wrap:anywhere">Etkinliğin kaynağı: ${escH(ETK_KAYNAK[a.id])}</p>` : ''}

      <nav class="prevnext mt-4" aria-label="Etkinlikler arası gezinme">
        ${prev ? `<a href="/etkinlikler/${prev.id}" class="pn"><span class="muted">← Önceki</span><strong>${prev.emoji} ${escH(prev.title)}</strong></a>` : '<span></span>'}
        ${next ? `<a href="/etkinlikler/${next.id}" class="pn pn-r"><span class="muted">Sonraki →</span><strong>${next.emoji} ${escH(next.title)}</strong></a>` : '<span></span>'}
      </nav>
    </div>
  </article>`;

  return page({
    title: `${a.title} — Evde Matematik Etkinliği | ABMATO`,
    desc: `${a.desc} ${a.ageGroups.map((g) => AGE[g]).join(', ')} için, ${a.dur} dakika. Malzemeler, adım adım yönerge ve koçluk ipucu.`,
    canonical: `${SITE}/etkinlikler/${a.id}`,
    body,
    jsonld,
  });
}

const sbProgram = (id) => ICERIK_PROG[id] ? `<details class="mt-3"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:800;color:var(--green-d)">Okuldaki karşılığı ▾</summary>${bagListe(ICERIK_PROG[id])}</details>` : '';

/* ── BECERİ KÖPRÜSÜ ──────────────────────────────────────────── */
function skillBridge() {
  const byBolum = {};
  for (const m of SB_MODULLER) (byBolum[m.bolum] = byBolum[m.bolum] || []).push(m);

  const sections = Object.entries(SB_BOLUM_META).map(([key, meta]) => {
    const mods = (byBolum[key] || []).sort((a, b) => a.sira - b.sira);
    if (!mods.length) return '';
    const cards = mods.map((m) => {
      const adimlar = (m.adimlar || []).map((s) => `<div class="step"><div class="step__n">${s.no}</div><div><p>${escH(s.eylem)}</p></div></div>`).join('');
      const sorular = (m.sorular || []).map((q) => `<li>${escH(q)}</li>`).join('');
      const dikkat = (m.dikkatler || []).map((d) => `<li>${escH(d)}</li>`).join('');
      const zorunlu = (m.araclar?.zorunlu || []).map((x) => `<li>${escH(x)}</li>`).join('');
      return `<details class="acc">
        <summary><span>${m.emoji} ${escH(m.baslik)} <span class="muted" style="font-weight:600">· ${escH(m.altBaslik || '')}</span></span></summary>
        <div class="acc-body">
          <div class="flex wrap gap" style="margin-bottom:.8rem">
            <span class="pill">${(m.siniflar || []).join(', ')}</span>
            <span class="pill pill--amber">⏱ ${m.sure} dk</span>
            ${m.onKosul ? `<span class="pill pill--blue">Ön koşul gerektirir</span>` : ''}
          </div>
          <p><strong>Hedef:</strong> ${escH(m.hedef)}</p>
          ${zorunlu ? `<p class="mt-2"><strong>Malzemeler:</strong></p><ul class="prose">${zorunlu}</ul>` : ''}
          ${m.araclar?.evYapimi ? `<div class="note note--green mt-2"><span class="ni" aria-hidden="true">♻️</span><div><strong>Ev yapımı:</strong> ${escH(m.araclar.evYapimi)}</div></div>` : ''}
          ${adimlar ? `<p class="mt-3"><strong>Adımlar:</strong></p><div class="steps mt-1">${adimlar}</div>` : ''}
          ${sorular ? `<p class="mt-3"><strong>Sorabileceğiniz sorular:</strong></p><ul class="prose">${sorular}</ul>` : ''}
          ${dikkat ? `<p class="mt-3"><strong>Dikkat:</strong></p><ul class="prose">${dikkat}</ul>` : ''}
          ${sbProgram(m.id)}
        </div>
      </details>`;
    }).join('\n');
    return `<section class="section" style="padding-block:1rem">
      <div class="container container--narrow">
        <div class="sb-sec">
          <h2>${escH(meta.ad)}</h2>
        </div>
        <div class="mt-3">${cards}</div>
      </div>
    </section>`;
  }).join('\n');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Beceri Köprüsü</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Beceri Köprüsü</h1>
        <p class="lead">Öğrenme güçlüğü olan öğrencilerde işlem becerileri için kanıta dayalı kabul edilen öğretim sırası: önce <strong>somut</strong> (elle tutulur), sonra <strong>yarı-somut</strong> (resim), en son <strong>soyut</strong> (sembol). Her modül ev yapımı malzeme alternatifleriyle.</p>
      </div>
    </div>
  </section>
  ${sections}
  <section class="section section--raised">
    <div class="container cta-band"><div class="card">
      <h2>Uygulamada kaldığınız yeri kaydedin</h2>
      <p class="mt-2">Uygulamada ilerleme kaydı, sıradaki adım önerisi de var.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/etkinlikler">Etkinlikler</a></div>
    </div></div>
  </section>`;

  return page({
    title: 'Beceri Köprüsü — 20 küçük adım, somuttan soyuta | ABMATO',
    desc: 'Sayılarda zorlanan çocuk için 20 küçük adım: önce nesne, sonra resim, en son işlem. Her adımın Maarif Modeli’ndeki karşılığı yanında.',
    canonical: SITE + '/beceri-koprusu',
    body,
  });
}

/* ── SAYI SOHBETİ ────────────────────────────────────────────── */
function mathTalk() {
  const sections = MATH_TALK_CONTEXTS.map((ctx) => {
    const items = MATH_TALK_EXTENDED.filter((t) => t.ctx === ctx.id);
    if (!items.length) return '';
    const cards = items.map((t) => `<div class="talk-card">
      <div class="talk-q">${escH(t.soru)}</div>
      <div class="talk-why">${escH(t.age.replace('-', '–'))} yaş · ${escH(t.neden || t.kategori)}</div>
      ${t.prog ? `<details class="mt-2"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:800;font-size:.9rem;color:var(--green-d)">Okuldaki karşılığı ▾</summary>${bagListe(t.prog)}</details>` : ''}
    </div>`).join('\n');
    return `<section class="section" style="padding-block:1.8rem">
      <div class="container">
        <div class="sb-sec">
          <h2>${escH(ctx.ad)}</h2>
        </div>
        <div class="grid grid-3 mt-3">${cards}</div>
      </div>
    </section>`;
  }).join('\n');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Sayı Sohbeti</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Sayı Sohbeti</h1>
        <p class="lead">Mutfakta, yolda, markette sorabileceğiniz ${MATH_TALK_EXTENDED.length} soru. Günde bir tanesi yeter.</p>
      </div>
      <div class="note note--green" style="max-width:820px"><span class="ni" aria-hidden="true">🧭</span><div><strong>Sorun, bekleyin, dinleyin.</strong> En az üç saniye bekleyin, sonra söylediğini genişletin. Cevabı siz vermeyin.</div></div>
    </div>
  </section>
  ${sections}
  <section class="section section--raised">
    <div class="container cta-band"><div class="card">
      <h2>Doğru anda doğru soru</h2>
      <p class="mt-2">Uygulama yaşa ve bulunduğunuz yere göre soru önerir.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/ebeveyn">Ebeveyn rehberi</a></div>
    </div></div>
  </section>`;

  return page({
    title: 'Sayı Sohbeti — Günlük Hayatta Matematik Soruları | ABMATO',
    desc: 'Mutfak, yol, market, yatma… 6 bağlamda 35+ hazır matematik sohbeti sorusu. Yaşa göre, “neden işe yarar” açıklamalarıyla. Sor-bekle-genişlet yöntemi.',
    canonical: SITE + '/sayi-sohbeti',
    body,
  });
}

/* ── ÖĞRETMENLER ─────────────────────────────────────────────── */
const mesajKutu = (metin) => `<div class="mesaj"><p>${escH(metin).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>').replace(/https:\/\/\S+/g, (u) => `<a href="${u.replace(SITE, '')}">${u.replace('https://', '')}</a>`).replace(/\n/g, '<br>')}</p>
      <div class="flex wrap gap"><button class="btn btn-primary" type="button" data-kopyala="${escA(metin)}" hidden>Metni kopyala</button></div></div>`;
const ogretmenUst = (yer, h1, lead, nav = '') => `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › ${yer ? '<a href="/ogretmenler">Öğretmenler</a> › ' + yer : 'Öğretmenler'}</nav>
      <div class="section-head" style="margin:1rem 0 0"><h1>${h1}</h1><p class="lead">${lead}</p></div>${nav}
    </div>
  </section>`;
function ogretmenHub() {
  return page({
    title: 'Öğretmenler İçin: Haftalık Aile Mesajları ve Aile Atölyesi | ABMATO',
    desc: 'Sınıf ve okul öncesi öğretmenleri için hazır haftalık aile mesajları, kısa hatırlatmalar ve 40 dakikalık aile matematik atölyesi planı. Ücretsiz, giriş gerekmez.',
    canonical: SITE + '/ogretmenler',
    body: `${ogretmenUst('', 'Aileye haftada iki kısa mesaj', 'Sınıfta hangi konuyu işliyorsanız mesajı hazır: evde bir etkinlik, bir oyun, bir akşam öyküsü. Kopyalayın, okulunuzun kullandığı iletişim yolundan gönderin.')}
  <section class="section"><div class="container container--narrow">
    <h2>1. Haftanın mesajı</h2>
    <p class="mt-2">Hafta başında gönderin. Sınıfınızı seçin, işlediğiniz konuyu bulun.</p>
    <nav class="flex wrap gap mt-3" aria-label="Yaş ve sınıf">${PROG_SAYFA.map((x) => `<a class="btn btn-primary" href="/ogretmenler/${x.slug}">${x.ad}</a>`).join('')}</nav>
    <h2 class="mt-4">2. Hafta ortası hatırlatması</h2>
    <p class="mt-2">Kısa olsun, tek bir şey istesin. Her hafta birini gönderin.</p>
    <div class="mesajlar mt-3">${HATIRLATMA.map(mesajKutu).join('')}</div>
    <h2 class="mt-4">3. Aile atölyesi</h2>
    <p class="mt-2">Dönem başında bir kez, 40 dakika. Planı, masa kartları ve davet metni hazır.</p>
    <p class="mt-3"><a class="btn btn-primary" href="/ogretmenler/aile-atolyesi">Atölye planını aç</a></p>
    <h2 class="mt-4">4. Okula geçiş yaprağı</h2>
    <p class="mt-2">1. sınıfa geçecek ya da yeni başlayan çocukların aileleri için tek yaprak: önünde sekiz küçük oyun, arkasında yılın sırası. Veli toplantısında dağıtabilirsiniz.</p>
    <p class="flex wrap gap mt-3"><a class="btn btn-primary" href="/birinci-sinifa-baslarken.pdf"><span aria-hidden="true">⬇</span> Yazdır (PDF)</a><a class="btn btn-ghost" href="/birinci-sinifa-baslarken">Sayfasını aç</a></p>
    <h2 class="mt-4">5. Çabuk bitiren öğrenci için soru kartları</h2>
    <p class="mt-2">1–4. sınıfın her öğrenme çıktısı için ikişer soru. Üst sınıfın konusuna geçmez; programdaki “zenginleştirme” ilkesine göre yazıldı. Kartı kesikli çizgiden arkaya katlayın; öğrenci yalnız soruyu görür. Kutuya koyabilir ya da eve gönderebilirsiniz.</p>
    <p class="flex wrap gap mt-3">${DRN.DERIN_SINIF.map(([g, ad]) => `<a class="btn btn-ghost" href="/derine-inme/${g}-sinif.pdf"><span aria-hidden="true">⬇</span> ${ad} kartları (PDF)</a>`).join('')}<a class="btn btn-ghost" href="/derine-inme">Sayfasını aç</a></p>
    <h2 class="mt-4">6. Konuyu hangi sırayla?</h2>
    <p class="mt-2">Eşit işareti, okul öncesinde ölçme ve hikâye problemi türleri: adım adım sıra, örnek soru ve etkinlikler. Kaynakları künyeleriyle yazılı.</p>
    <p class="mt-3"><a class="btn btn-ghost" href="/ogretmenler/konu-sirasi">Sayfasını aç</a></p>
    <h2 class="mt-4">7. Birlikte düzeltelim</h2>
    <p class="mt-2">ABMATO’nun metinlerini sınıfı bilen bir göz okusun. Bir bölüm seçin, 20 dakikada okuyup işaretleyin.</p>
    <p class="mt-3"><a class="btn btn-ghost" href="/ogretmenler/okuma">Okuma formunu aç</a></p>
    <div class="note note--green mt-4"><span class="ni" aria-hidden="true">🔎</span><div><strong>Neden iki mesaj?</strong> 758 okul öncesi çocukla yapılan bir araştırmada, yalnız malzeme verilen ailelerin çocuklarında fark görülmedi. Malzemeye hatırlatma eklenince altı ay sonunda çocukların matematik puanı daha yüksekti; sonuç istatistiksel olarak sınırdaydı (<a href="https://bfi.uchicago.edu/working-paper/boosting-parent-child-math-engagement-and-preschool-childrens-math-skills-evidence-from-an-rct-with-low-income-families/" rel="noopener">MPACT çalışması</a>). ABMATO’nun mesajları henüz bir araştırmayla sınanmadı.</div></div>
    <div class="note note--amber mt-3"><span class="ni" aria-hidden="true">✋</span><div><strong>Göndermeden önce</strong> MEB’in ve okulunuzun veli iletişimi kurallarına bakın; mesajı resmî kanaldan paylaşın. Bunlar ödev değildir: yapan yapmayan listesi tutmayın, çocuk adı ya da fotoğrafı istemeyin.</div></div>
    <p class="muted mt-3" style="font-size:.92rem">Mesajı siz gönderirsiniz; ABMATO kimsenin telefon numarasını istemez ve görmez.</p>
  </div></section>`,
  });
}
function ogretmenSayfa(p) {
  const nav = `<nav class="flex wrap gap mt-3" aria-label="Yaş ve sınıf">${PROG_SAYFA.map((x) => `<a class="btn ${x === p ? 'btn-primary' : 'btn-ghost'}" href="/ogretmenler/${x.slug}"${x === p ? ' aria-current="page"' : ''}>${x.ad}</a>`).join('')}</nav>`;
  const bolum = (ad, ek, L, y) => `<div class="mt-4"><h2 style="font-size:1.35rem">${ad}${ek}</h2><div class="mt-2">${L.map((m) => `<details class="acc" id="${m.kod}${y ? '-' + y : ''}"><summary><span>${escH(m.ad)}</span></summary><div class="acc-body">${mesajKutu(m.metin)}<p class="muted" style="font-size:.88rem"><a href="${ciktiHref(m.kod, y)}">${m.kod}</a></p></div></details>`).join('')}</div></div>`;
  let govde;
  if (p.g) {
    const M = new Map(mesajlar(unitsByGrade(p.g).flatMap((u) => u.outcomes)).map((m) => [m.kod, m]));
    govde = unitsByGrade(p.g).map((u) => bolum(`${u.no}. ${u.ad}`, ` <span class="muted" style="font-size:.95rem;font-weight:600">· ${u.saat} ders saati</span>`, u.outcomes.map((o) => M.get(o.code)))).join('');
  } else govde = OO_YASLAR.map((y) => bolum(yasAd(y), '', mesajlar(getOutcomesByAge(y), y), y)).join('');
  return page({
    title: `${p.ad} Matematik: Haftalık Aile Mesajları | ABMATO`,
    desc: `${p.ad} matematik konuları için ailelere gönderilecek hazır mesajlar: evde bir etkinlik, birlikte bir oyun, bir akşam öyküsü.`,
    canonical: `${SITE}/ogretmenler/${p.slug}`,
    body: `${ogretmenUst(p.ad, `${p.ad}: haftanın mesajı`, 'İşlediğiniz konuyu açın, mesajı kopyalayıp gönderin. Bir konu iki hafta sürüyorsa ikinci hafta yalnız hatırlatma gönderin.', nav)}
  <section class="section" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">${govde}
    <p class="muted mt-4" style="font-size:.9rem">Konuların etkinliklerle bağını ABMATO ekibi kurmuştur; MEB onayı değildir.</p></div></section>`,
  });
}
function siraSayfa() {
  const OKUMA = { tam: 'İlgili bölümünü okuduk.', 'öz': 'Yalnız özetini okuduk.', 'künye': 'Yalnız künyesini doğruladık.' };
  const kaynakBag = (d) => !d ? '' : d.startsWith('ERIC') ? ` <a href="https://eric.ed.gov/?id=${d.slice(5)}" rel="noopener">${d}</a>` : ` <a href="https://doi.org/${escH(d)}" rel="noopener">doi.org/${escH(d)}</a>`;
  const sinifYaz = (T) => { const g = [1, 2, 3, 4].filter((x) => T.some((t) => SINIF_TUR[x].includes(t))); return g.length > 1 ? `${g[0]}.–${g.at(-1)}. sınıf` : `${g[0]}. sınıf`; };
  const bolum = (id, S) => `<section id="${id}" class="mt-4"><h2>${S.ad} <span class="muted" style="font-size:.95rem;font-weight:600">· ${S.sinif}</span></h2><p class="mt-2">${escH(S.giris)}</p>
    ${S.adim ? `<ol class="sira mt-3">${S.adim.map(([ad, ne, L]) => `<li><h3>${escH(ad)}</h3><p>${escH(ne)}</p><div class="flex wrap gap mt-2">${L.map(etkLink).join('')}</div></li>`).join('')}</ol>`
    : S.aile.map(([ad, ne, L]) => `<h3 class="mt-3">${escH(ad)}</h3><p>${escH(ne)}</p><dl class="sira-tur mt-2">${L.map(([t, T, o]) => `<div><dt>${escH(t)} <span class="muted">· ${sinifYaz(T)}</span></dt><dd>${escH(o)}</dd></div>`).join('')}</dl>`).join('') + `<p class="flex wrap gap mt-3">${[1, 2, 3, 4].map((g) => `<a class="btn btn-ghost" href="/app/#problem=${g}">${g}. sınıf hikâyeleri</a>`).join('')}</p>`}
    <h3 class="mt-3">Dikkat edin</h3><ul class="prose mt-2">${S.dikkat.map((x) => `<li>${escH(x)}</li>`).join('')}</ul>
    <details class="acc mt-3"><summary><span>Kaynaklar</span></summary><div class="acc-body"><ul class="prose">${S.kaynak.map(([k, d, o, n]) => `<li>${escH(k)}${kaynakBag(d)}<br><span class="muted">${escH(n)} ${OKUMA[o]}</span></li>`).join('')}</ul>${S.sinir ? `<p class="mt-2">${escH(S.sinir)}</p>` : ''}</div></details></section>`;
  return page({
    title: 'Konuyu Hangi Sırayla? Eşitlik, Ölçme, Problem Türleri | ABMATO',
    desc: 'Öğretmenler için üç konuda sıra ve örnek: eşit işareti, okul öncesinde ölçme ve hikâye problemi türleri. Etkinlikler ve doğrulanmış künyelerle.',
    canonical: SITE + '/ogretmenler/konu-sirasi',
    body: `${ogretmenUst('Konu sırası', 'Konuyu hangi sırayla?', 'Üç konuda küçük adımlar, örnek sorular ve o adıma uyan ev etkinlikleri.', `<nav class="flex wrap gap mt-3" aria-label="Konular">${Object.entries(SIRA).map(([id, S]) => `<a class="btn btn-ghost" href="#${id}">${S.ad}</a>`).join('')}</nav>`)}
  <section class="section" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">${Object.entries(SIRA).map(([id, S]) => bolum(id, S)).join('')}
    <p class="muted mt-4" style="font-size:.9rem">Sıralar öneridir; öğretim programının yerini tutmaz. Etkinliklerin programla bağını ABMATO ekibi kurmuştur; MEB onayı değildir.</p></div></section>`,
  });
}
/* Öğretmen okuma formu — bkz. okuma-formu.mjs */
const OKUMA_JS = '<script defer src="/assets/js/okuma.js"></script>\n';
const OKUMA_PAKET = okumaPaketleri();
const okumaUst = (yer, h1, lead) => ogretmenUst(yer === 'Birlikte düzeltelim' ? yer : `<a href="/ogretmenler/okuma">Birlikte düzeltelim</a> › ${yer}`, h1, lead);
const okumaHubSayfa = () => page({ title: 'Öğretmen Okuması: Birlikte Düzeltelim | ABMATO', desc: 'Öğretmenler için okuma formu: bir bölüm seçin, 20 dakikada okuyup işaretleyin, sonucu gönderin. Kayıt gerekmez.', canonical: SITE + '/ogretmenler/okuma', bas: OKUMA_JS, body: okumaHub(OKUMA_PAKET, okumaUst) });
const okumaPaketSayfa = (p) => page({ title: `Okuma formu: ${p.sAd}, ${p.ad} | ABMATO`, desc: `Öğretmen okuma formu: ${p.sAd}, ${p.ad}.`, canonical: `${SITE}/ogretmenler/okuma/${p.slug}`, bas: '<meta name="robots" content="noindex">\n' + OKUMA_JS, body: okumaSayfa(p, okumaUst) });
function atolyeSayfa() {
  const liste = (L) => `<ul class="prose mt-2">${L.map((x) => `<li>${escH(x)}</li>`).join('')}</ul>`;
  return page({
    title: 'Aile Matematik Atölyesi: 40 Dakikalık Plan | ABMATO',
    desc: 'Okulda ailelerle yapılacak 40 dakikalık matematik atölyesi: akış, dört masa, davet metni ve yazdırılabilir masa kartları.',
    canonical: SITE + '/ogretmenler/aile-atolyesi',
    body: `${ogretmenUst('Aile atölyesi', '40 dakikalık aile atölyesi', escH(ATOLYE.amac), '<p class="mt-3"><a class="btn btn-primary btn-lg" href="/ogretmenler/aile-atolyesi.pdf" download><span aria-hidden="true">⬇</span> Planı ve kartları indir (PDF)</a></p>')}
  <section class="section"><div class="container container--narrow">
    <h2>Akış</h2>
    <div class="steps mt-3">${ATOLYE.akis.map(([dk, ad, ne]) => `<div class="step"><div class="step__dk">${dk}<small>dk</small></div><div><h3>${ad}</h3><p>${escH(ne)}</p></div></div>`).join('')}</div>
    <h2 class="mt-4">Hazırlık</h2>${liste(ATOLYE.hazirlik)}
    <h2 class="mt-4">Masalar</h2>
    <p class="mt-2">Sınıfınıza uyan dörtlüyü seçin.</p>
    ${ATOLYE.masalar.map(([ad, L]) => `<h3 class="mt-3">${ad}</h3><div class="flex wrap gap mt-2">${L.map(etkLink).join('')}</div>`).join('')}
    <h2 class="mt-4">Dikkat edin</h2>${liste(ATOLYE.dikkat)}
    <h2 class="mt-4">Davet metni</h2><div class="mt-2">${mesajKutu(ATOLYE.davet)}</div>
    <h2 class="mt-4">Bir hafta sonra</h2><p class="mt-2">${escH(ATOLYE.son)}</p>
  </div></section>`,
  });
}

/* ── YAZDIR, KES, OYNA ───────────────────────────────────────── */
function malzemeSayfa() {
  const yasAd = (y) => y === 'oo' ? 'Okul öncesi' : y + '. sınıf';
  const ACT = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));
  return page({
    title: 'Yazdır, Kes, Oyna: Matematik Malzemeleri (PDF) | ABMATO',
    desc: 'Sayı kartları, onluk kart, yüzlük tablo, kâğıt saat, oyun parası, kesir duvarı, tangram ve daha fazlası. Ücretsiz A4 PDF; yazıcısı olmayanlar için evde yapılışı.',
    canonical: SITE + '/malzemeler',
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › Malzemeler</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>Yazdır, kes, oyna</h1><p class="lead">Etkinliklerde kullandığınız ${Object.keys(MALZEME).length} malzeme. Yazıcınız yoksa her birinin altında evde nasıl yapılacağı yazıyor.</p></div>
    <h2 class="mt-4" style="font-size:1.15rem">Sınıfın bütün malzemeleri bir arada</h2>
    <div class="flex wrap gap mt-2">${MALZEME_SET.map((m) => `<a class="btn btn-primary" href="/malzemeler/${m.slug}.pdf"><span aria-hidden="true">⬇</span> ${m.kisa} (${m.sayfa} sayfa)</a>`).join('')}</div>
    <p class="muted mt-2">Hepsini basmanız gerekmez; önce bir iki malzemeyle başlayın.</p>
  </div></section>
  <section class="section"><div class="container"><div class="mlz">${Object.entries(MALZEME).map(([k, m]) => `
    <article class="card" id="${k}"><a href="/malzemeler/${k}.pdf" tabindex="-1" aria-hidden="true"><img src="/malzemeler/${k}.svg" alt="" loading="lazy" width="543" height="720"></a>
      <h2>${m.ad}</h2><p class="muted">${m.yas.map(yasAd).join(' · ')}</p><p class="mt-2">${escH(m.ne)}</p>
      <p class="mt-2"><strong>Yazıcı yoksa:</strong> ${escH(m.elle)}</p>
      ${Object.values(KAGIT_OYUN).filter((x) => x.mlz === k).map((x) => `<details class="mt-2"><summary>İki kişilik oyun: ${escH(x.ad)}</summary><ol class="prose">${x.adim.map((a) => `<li>${escH(a)}</li>`).join('')}</ol>${x.adim.some((a) => / zar at/.test(a)) ? '<p class="muted">Zar yoksa altı kâğıda 1’den 6’ya kadar yazıp çekin.</p>' : ''}${x.dikkat ? `<p class="muted">${escH(x.dikkat)}</p>` : ''}</details>`).join('')}
      ${m.etk.length ? `<details class="mt-2"><summary>${m.etk.length} etkinlikte kullanılıyor</summary><ul class="prose">${m.etk.map((id) => `<li><a href="/etkinlikler/${id}">${escH(ACT[id].title)}</a></li>`).join('')}</ul></details>` : '<p class="mt-2"><a href="/app/#sayi-yolu">Telefonda oynayın →</a></p>'}
      <p class="mt-3"><a class="btn btn-ghost" href="/malzemeler/${k}.pdf"><span aria-hidden="true">⬇</span> PDF (${SAYFA[k]().length} sayfa)</a></p></article>`).join('')}</div>
    <p class="muted mt-4">Yazdırırken “Gerçek boyut” ya da “%100” seçin; kareler 1 santimetre olur. Küçük parçaları üç yaşından küçük çocuklardan uzak tutun. Kesme işinde yanında olun.</p>
  </div></section>`,
  });
}

/* ── AKŞAM SORULARI ──────────────────────────────────────────── */
function aksamSorulari() {
  const ozet = 'style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:800;color:var(--green-d)"';
  const kart = (q) => `<article class="card" id="${q.id}" style="scroll-margin-top:90px">
      <h2 style="font-size:1.35rem"><span aria-hidden="true">${q.ikon}</span> ${escH(q.ad)}</h2>
      <p class="mt-2" style="font-size:1.08rem;line-height:1.65">${escH(q.oyku)}</p>
      ${q.s.map(([s, y, n, prog], i) => `<div class="mt-3" style="border-top:1px solid var(--line);padding-top:.8rem"><h3 style="font-size:.95rem;color:var(--green-d)">${aksamDuzeyAd(q, i)}</h3>
        <p style="font-weight:700">${escH(s)}</p>
        <details><summary ${ozet}>Yanıtı göster ▾</summary><p><strong>${escH(y)}</strong></p><p>${escH(n)}</p><p style="font-size:.92rem;font-weight:700;margin-top:.6rem">Okuldaki karşılığı</p>${bagListe(prog)}</details></div>`).join('')}
    </article>`;
  return page({
    title: 'Akşam Soruları — Yatmadan Önce Matematik | ABMATO',
    desc: `Yatmadan önce okunacak ${AKSAM_SORULARI.length} kısa öykü. Her öyküde okul öncesi, 1–2. sınıf ve 3–4. sınıf için birer matematik sorusu ve yanıtı var.`,
    canonical: SITE + '/aksam-sorulari',
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Akşam Soruları</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Akşam Soruları</h1>
        <p class="lead">Üç dakikalık ${AKSAM_SORULARI.length} öykü. Her birinde üç yaş düzeyine birer soru var; kardeşler aynı öyküyü birlikte dinler.</p>
      </div>
      <div class="note note--green" style="max-width:820px"><span class="ni" aria-hidden="true">🌙</span><div><strong>Öyküyü okuyun, soruyu sorun, bekleyin.</strong> Yanıtı açmadan önce “Nasıl buldun?” deyin. Çocuk yorgunsa yalnız öykü de yeter.</div></div>
      <div class="hero-cta mt-3"><a class="btn btn-primary btn-lg" href="/app/#aksam">Bu akşamın sorusunu aç →</a></div>
    </div>
  </section>
  <section class="section"><div class="container"><div class="grid grid-2" style="align-items:start">${AKSAM_SORULARI.map(kart).join('\n')}</div></div></section>`,
  });
}

/* ── TAKILDIĞINIZDA ─────────────────────────────────────────── */
function rehberSayfa() {
  const sinifCip = (id) => `<div class="fchips rs-cip" role="group" aria-label="Sınıf seçin" hidden>${REHBER_SINIF.map(([k, ad]) => `<button type="button" class="fchip" data-rs-sec="${k}" aria-pressed="false">${ad}</button>`).join('')}</div>`;
  const bolum = (b) => `<section id="${b.id}" class="rhb-ic mt-4" style="scroll-margin-top:90px"><h2>${b.ikon} ${b.ad}</h2>${b.sinifli
    ? REHBER_SINIF.map(([k, ad], i) => `${i ? '' : /<p class="rhb-giris">.*?<\/p>/s.exec(rehberHtml(b.id, '1'))[0] + sinifCip(b.id)}<div data-rs="${k}"><h3 class="mt-3" id="${b.id}-${k}">${ad}</h3>${rehberHtml(b.id, k, oyunLink, masaLink).replace(/<p class="rhb-giris">.*?<\/p>/s, (m) => b.id === 'okul' && k === 'oo' ? m : '')}</div>`).join('') + (b.id === 'yanlis' ? `<p class="mt-3"><a class="btn btn-ghost" href="/app/#ara=${encodeURIComponent('52 − 27 = 35')}">🔎 Kendi örneğinizi yazın: 52 − 27 = 35</a></p>` : '')
    : rehberHtml(b.id, '1', oyunLink, masaLink, `<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="/app/#problem">📖 Hikâye Problemleri</a>`)}</section>`;
  return page({
    title: 'Matematikte Takıldığınızda: Ödev, Problem, Çarpım Tablosu | ABMATO',
    desc: 'Ödevde cevabı vermeden yardım, anlaşılmayan problem, okulda öğretilen yollar, sık yapılan yanlışların anlamı, çarpım tablosu ve “Matematiği sevmiyorum” diyen çocuk için kısa rehber.',
    canonical: SITE + '/takildiginizda',
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Takıldığınızda</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>Takıldığınızda</h1><p class="lead">Evde en çok zorlayan altı an. Size uyanı açın.</p></div>
    <nav class="flex wrap gap mt-3" aria-label="Bölümler">${BOLUM.map((b) => `<a class="btn btn-ghost" href="#${b.id}">${b.ikon} ${b.ad}</a>`).join('')}</nav>
    <form class="ara-form mt-3" onsubmit="location.href='/app/#ara='+encodeURIComponent(this.elements[0].value.trim().slice(0,60));return false"><label for="ara-s">Konuyu ya da ödevdeki işlemi yazın</label><div><input class="fsearch" type="search" id="ara-s" placeholder="kesir, saat, 52 − 27" autocomplete="off" required><button class="btn btn-primary" type="submit">Ara</button></div><small>Yanıtı yanlışsa onu da yazın: 52 − 27 = 35. Uygulamada açılır, kayıt gerekmez.</small></form>
  </div></section>
  <section class="section" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">${BOLUM.map(bolum).join('')}
    <p class="muted mt-4" style="font-size:.9rem">Sınırlar ve adımlar Maarif Modeli programına göre yazıldı; örnekler ve ev önerileri ABMATO ekibinindir, MEB onayı değildir. Çocuğunuzun öğretmeni başka bir yol kullanabilir.</p></div></section>
  <script>
  /* Sınıf seçimi: seçilen sınıf ve açık başlıklar bu sayfanın geçmişinde durur; uygulamadan geri dönünce yer kaybolmaz. */
  (function(){
    var D=[].slice.call(document.querySelectorAll('[data-rs]')), B=[].slice.call(document.querySelectorAll('[data-rs-sec]')), A=[].slice.call(document.querySelectorAll('.rhb-ic details'));
    var h=/-(oo|[1-4])$/.exec(location.hash), S=history.state||{}, s=S.rs||(h&&h[1])||'1';
    function yaz(){ var y={}; for(var k in history.state||{}) y[k]=history.state[k]; y.rs=s; y.acik=A.map(function(d,i){ return d.open?i:-1; }).filter(function(i){ return i>-1; }); try{ history.replaceState(y,''); }catch(e){} }
    function goster(){
      document.querySelectorAll('.rhb-ic').forEach(function(b){ var L=D.filter(function(d){ return b.contains(d); }); if(!L.length) return;
        var v=L.some(function(d){ return d.getAttribute('data-rs')===s; })?s:'1'; L.forEach(function(d){ d.hidden=d.getAttribute('data-rs')!==v; });
        b.querySelectorAll('[data-rs-sec]').forEach(function(x){ var o=x.getAttribute('data-rs-sec')===v; x.classList.toggle('is-active',o); x.setAttribute('aria-pressed',o); }); });
    }
    document.querySelectorAll('.rs-cip').forEach(function(x){ x.hidden=false; });
    B.forEach(function(b){ b.addEventListener('click', function(){ var y=b.getBoundingClientRect().top; s=b.getAttribute('data-rs-sec'); goster(); scrollBy(0, b.getBoundingClientRect().top-y); yaz(); }); });
    (S.acik||[]).forEach(function(i){ if(A[i]) A[i].open=true; });
    A.forEach(function(d){ d.addEventListener('toggle', yaz); });
    goster(); if(h && !S.rs) document.querySelector(location.hash).scrollIntoView();
    window.addEventListener('hashchange', function(){ var y=/-(oo|[1-4])$/.exec(location.hash); if(y){ s=y[1]; goster(); document.querySelector(location.hash).scrollIntoView(); } });
  })();
  </script>`,
  });
}

/* ── DERİNE İNME: tanıtım ve sınıf sayfaları ────────────────── */
/* ─── Günün anı: altı an, malzemesiz kısa işler ─── */
export const AN_SINIF = [['preschool', 'okul-oncesi', 'Okul öncesi'], ['grade_1', '1-sinif', '1. sınıf'], ['grade_2', '2-sinif', '2. sınıf'], ['grade_3', '3-sinif', '3. sınıf'], ['grade_4', '4-sinif', '4. sınıf']];
function anSayfa() {
  const kutu = (a) => `<details class="rhb" data-yas="${a.ageGroups.join(' ')}"><summary><span>${escH(sorulacak(a))}<small>${escH(a.title)} · ${a.dur} dk</small></span></summary><div><ol>${a.steps.map((x) => `<li>${escH(x)}</li>`).join('')}</ol><p><strong>İpucu:</strong> ${escH(a.tip)}</p><p><a href="/etkinlikler/${a.id}">Etkinliğin sayfası →</a></p></div></details>`;
  return page({
    title: 'Sofrada, Yolda, Markette 5 Dakikalık Matematik Soruları | ABMATO',
    desc: 'Malzeme hazırlamadan, zaten yaptığınız işin içinde matematik: sofrada, yolda, alışverişte, sıra beklerken, banyoda ve yatmadan önce. Okul öncesi–4. sınıf.',
    canonical: SITE + '/gunun-ani',
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Günün anı</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>Günün anında matematik</h1><p class="lead">Ayrı vakit açmanız gerekmez. Zaten yaptığınız bir işin içinde tek bir soru sorun. Malzeme yok, en çok ${AN_SURE} dakika.</p></div>
    <div class="flex wrap gap mt-3">${Object.entries(ANLAR).map(([k, x]) => `<a class="btn btn-ghost" href="#${k}"><span aria-hidden="true">${x.ikon}</span> ${x.ad}</a>`).join('')}</div>
  </div></section>
  <section class="section rhb-ic" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    <div class="fchips rs-cip" role="group" aria-label="Sınıf seçin" id="an-yas" hidden><button type="button" class="fchip is-active" data-y="" aria-pressed="true">Hepsi</button>${AN_SINIF.map(([k, , ad]) => `<button type="button" class="fchip" data-y="${k}" aria-pressed="false">${ad}</button>`).join('')}</div>
    ${Object.entries(ANLAR).map(([k, x]) => `<h2 id="${k}">${x.ikon} ${x.ad}</h2><p>${x.not}</p>${ACTIVITIES.filter((a) => a.sor && a.context?.includes(k)).map(kutu).join('')}<p><a class="btn btn-ghost" href="/app/#an=${k}">Uygulamada tek soru göster →</a></p>`).join('')}
    <h2 id="kart">Buzdolabı kartı</h2><p>Çocuğunuzun sınıfını seçin, yazdırıp asın. Altı an, her biri için üç kısa iş.</p>
    <p class="flex wrap gap">${AN_SINIF.map(([, d, ad]) => `<a class="btn btn-ghost" href="/gunun-ani/${d}.pdf"><span aria-hidden="true">⬇</span> ${ad} (PDF)</a>`).join('')}</p>
    <h2 id="nasil">Nasıl sorulur?</h2><ol><li>Bir an seçin. Her gün değil, haftada iki üç kez yeter.</li><li>Soruyu sorun ve üç saniye bekleyin.</li><li>Cevap yanlışsa düzeltmeyin. “Nasıl buldun?” deyin, birlikte sayın.</li><li>İstemiyorsa bırakın. Başka gün yine sorarsınız.</li></ol>
  </div></section>
  <script>(function(){
    var K=document.getElementById('an-yas'), B=[].slice.call(K.querySelectorAll('button')), D=[].slice.call(document.querySelectorAll('[data-yas]')); K.hidden=false;
    function sec(y){ D.forEach(function(d){ d.hidden=!!y&&(' '+d.getAttribute('data-yas')+' ').indexOf(' '+y+' ')<0; }); B.forEach(function(b){ var o=b.getAttribute('data-y')===y; b.classList.toggle('is-active',o); b.setAttribute('aria-pressed',o); }); try{ history.replaceState(Object.assign({},history.state,{anYas:y}),''); }catch(e){} }
    B.forEach(function(b){ b.addEventListener('click',function(){ sec(b.getAttribute('data-y')); }); });
    if(history.state&&history.state.anYas) sec(history.state.anYas);
  })();</script>`,
  });
}
const derinDugme = (g) => `<a class="btn btn-primary" href="/app/#derine-inme=${g}">Uygulamada aç →</a><a class="btn btn-ghost" href="/derine-inme/${g}-sinif.pdf"><span aria-hidden="true">⬇</span> Kartları yazdır (PDF)</a>`;
function derinSayfa() {
  const ornek = { yol:'MAT.2.2.2:0', kac:'MAT.1.1.2:0', hep:'MAT.2.2.5:1', ya:'MAT.1.3.4:1', hata:'MAT.2.1.8:1', kur:'MAT.1.1.6:0' };
  return page({
    title: 'Çabuk Kavrayan Çocuğa Matematik Soruları: Derine İnme | ABMATO',
    desc: `Çocuğunuz konuyu çabuk mu kavradı? Üst sınıfa geçmeden aynı konuda düşündüren ${DRN.derinHepsi().length} soru: 1–4. sınıf, ipucu ve “ne duymalı” açıklamasıyla, yazdırılabilir.`,
    canonical: SITE + '/derine-inme',
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Derine inme</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>Derine inme soruları</h1><p class="lead">${DRN.GIRIS} ${DRN.NEDEN}</p></div>
    <div class="grid grid-2 mt-3">${DRN.DERIN_SINIF.map(([g, ad]) => `<a class="card card-hover yatay" href="/derine-inme/${g}-sinif"><div class="card__icon" aria-hidden="true">🐳</div><div><h2>${ad}</h2><p>${getOutcomesByGrade(+g).length} konu, ${DRN.derinHepsi(g).length} soru</p></div></a>`).join('')}</div>
  </div></section>
  <section class="section rhb-ic" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    ${DRN.derinNasil('h2')}
    <h2 id="turler">Altı tür soru</h2><p>Her türden birer örnek:</p>
    ${Object.keys(DRN.TUR).map((t) => { const s = DRN.derinSoru(ornek[t]); if (s.tur !== t) throw new Error('Derine inme örneği yanlış türde: ' + t); return DRN.derinKutu(ornek[t], { konu: `${s.kod[4]}. sınıf` }); }).join('')}
    ${DRN.derinKanit()}</div></section>`,
  });
}
function derinSinifSayfa(g, ad) {
  return page({
    title: `${ad} Matematik: Düşündüren ${DRN.derinHepsi(g).length} Soru (Derine İnme) | ABMATO`,
    desc: `${ad} konularını çabuk kavrayan çocuk için ${DRN.derinHepsi(g).length} düşündürücü soru. Üst sınıfa geçmeden derinleşir. Her soruda ipucu ve aileye açıklama var; kartları yazdırılabilir.`,
    canonical: `${SITE}/derine-inme/${g}-sinif`,
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/derine-inme">Derine inme</a> › ${ad}</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>${ad}: derine inme soruları</h1><p class="lead">${DRN.GIRIS} Bir akşam, bir soru yeter.</p></div>
    <div class="flex wrap gap mt-3">${derinDugme(g)}</div>
    <nav class="flex wrap gap mt-3" aria-label="Sınıf">${DRN.DERIN_SINIF.map(([x, a]) => `<a class="btn ${x === g ? 'btn-primary' : 'btn-ghost'}" href="/derine-inme/${x}-sinif"${x === g ? ' aria-current="page"' : ''}>${a}</a>`).join('')}</nav>
  </div></section>
  <section class="section rhb-ic" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    <p><a href="/derine-inme#nasil">Nasıl sorulur?</a> Sorun, bekleyin, “Nereden biliyorsun?” deyin.</p>
    ${unitsByGrade(+g).map((u) => `<h2>${u.ad}</h2>${u.outcomes.map(({ code }) => `<details class="rhb" id="${code}"><summary><span>${OYUN[code].ikon} ${escH(veliDili(code))}</span></summary><div>${DRN.DERIN[code].map((_, i) => DRN.derinKutu(`${code}:${i}`)).join('')}
      <div class="rhb-dug">${oyunLink(code)}<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="${ciktiHref(code)}">Programdaki yeri</a></div></div></details>`).join('')}`).join('')}
    ${DRN.derinKanit()}</div></section>`,
  });
}

/* ── 1. SINIFA BAŞLARKEN ────────────────────────────────────── */
function birinciSayfa() {
  const kart = (x) => `<details class="rhb"><summary><span>${x.ikon} ${x.ad}</span></summary><div><p><b>Oynayın:</b> ${x.yap}</p><p><b>Bakın:</b> ${x.bak}</p>
      <p class="rhb-de"><b>Kolay geldiyse:</b> ${x.k}</p><p class="rhb-de"><b>Yardımla yaptıysa:</b> ${YARDIMLA}</p><p class="rhb-de"><b>Henüz değilse:</b> ${x.h}</p>
      <div class="rhb-dug">${[['Kolay', 'k'], ['Yardımla', 'y'], ['Henüz', 'h']].map(([ad, d]) => `<a class="btn btn-ghost" style="font-size:.92rem;padding:.55rem .9rem;min-height:44px" href="${oyunHref(...x.o[d])}">🎮 ${ad}: ${escH(OYUN[x.o[d][0]].ad)}</a>`).join('')}${etkLink(x.e)}</div></div></details>`;
  return page({
    title: '1. Sınıfa Başlarken Matematik: Ne Beklemeli, Ne Oynamalı? | ABMATO',
    desc: '1. sınıfa başlayacak çocuğun toplama bilmesi gerekmez. Okul nereden başlar, evde hangi oyunlar oynanır, ilk haftalarda ne sorulur? Yazdırılabilir kısa aile rehberi.',
    canonical: SITE + '/birinci-sinifa-baslarken',
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › 1. sınıfa başlarken</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>1. sınıfa başlarken</h1><p class="lead">${GIRIS}</p></div>
    <div class="hero-cta mt-3"><a class="btn btn-primary btn-lg" href="/app/#birinci-sinif">Uygulamada aç →</a><a class="btn btn-ghost btn-lg" href="/birinci-sinifa-baslarken.pdf"><span aria-hidden="true">⬇</span> Yazdır (PDF)</a></div>
  </div></section>
  <section class="section rhb-ic" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    ${birinciUst('h2')}
    <h2 id="oyunlar">Birlikte bakın: sekiz küçük oyun</h2><p>${OYNA}</p>${BAK.map(kart).join('')}
    ${birinciAlt('h2', `<div class="rhb-kutu"><h3>Öğretmene not</h3><p>${NOT}</p></div>`)}
    <p class="mt-4">Okul açılmadan önce daha çok oyun için: <a href="/yaz-plani/okul-oncesi">1. sınıfa başlayacaklar için yaz planı</a>.</p></div></section>`,
  });
}

/* ── DİSKALKULİ REHBERİ ─────────────────────────────────────── */
function diskalkuliSayfa() {
  const ul = (L) => `<ul>${L.map((x) => `<li>${x}</li>`).join('')}</ul>`, iki = (L) => ul(L.map(([a, b]) => `<b>${a}.</b> ${b}`));
  const soru = (q, a) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } });
  return page({
    title: 'Diskalkuli Rehberi: Bu Yaşta Olağan mı, Kime Sorulur? | ABMATO',
    desc: 'Çocuğunuz sayılarla zorlanıyorsa: sınıf sınıf olağan yanlışlar, not alınacak durumlar, evde yapılabilecekler, öğretmen ve RAM süreci. Tanı koymaz.',
    canonical: SITE + '/diskalkuli',
    jsonld: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [soru('Diskalkuli nedir?', DK.NEDIR), soru('Parmakla saymak diskalkuli belirtisi midir?', DK.EVDE[1][2] + ' ' + DK.OLCU), soru('Diskalkuli için nereye başvurulur?', DK.KIME.slice(0, 3).map((x) => x[1]).join(' '))] }),
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › Diskalkuli rehberi</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>Diskalkuli rehberi</h1><p class="lead">${DK.DESTEK}</p></div>
    <div class="note note--blue mt-3"><span class="ni" aria-hidden="true">ℹ️</span><div>${DK.UYARI}</div></div>
    <div class="hero-cta mt-3"><a class="btn btn-primary btn-lg" href="/app/#diskalkuli">Uygulamada aç →</a><a class="btn btn-ghost btn-lg" href="#ram">Kime başvurayım?</a></div>
  </div></section>
  <section class="section rhb-ic" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    <h2>Diskalkuli nedir?</h2><p>${DK.NEDIR}</p>
    <h2 id="yas">Bu yaşta olağan mı?</h2><p>${DK.OLCU} Çocuğunuzun sınıfını açın.</p>
    ${DK.YAS_SIRA.map((g) => { const [ad, gir, o, n] = DK.YAS[g]; return `<details class="rhb"><summary><span>${ad}</span></summary><div><p>${gir}</p><h3>Sık görülür, endişelenmeyin</h3>${ul(o)}<h3>Aylardır sürüyorsa not alın</h3>${ul(n)}<p>Notunuzu bir örnekle öğretmenine gösterin.</p></div></details>`; }).join('')}
    <h2>Başka ne olabilir?</h2><p>Diskalkuliye benzeyen başka durumlar da vardır.</p>${iki(DK.NEDEN)}
    <h2>En çok nerede zorlanıyor?</h2>${DK.ALAN.map(([i, a, g, y]) => `<div class="rhb-kutu"><h3>${i} ${a}</h3><p>${g}</p><p class="rhb-de"><b>Ne yapın?</b> ${y}</p></div>`).join('')}
    <h2>Evde ne yapabilirim?</h2>${iki(DK.EVDE.map((x) => x.slice(1)))}<p>${DK.EVDE_SINIR}</p>
    <h2 id="ram">Kime başvurayım?</h2><ol class="rhb-basamak">${DK.KIME.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol><p>${DK.RAM}</p>
    ${DK.dkKanit()}
    <p class="mt-4"><a href="/kaynaklar.html">Ücretsiz rehber kitaplar</a> · <a href="/takildiginizda">Takıldığınızda ne diyeceksiniz?</a></p></div></section>`,
  });
}

/* ── YAZ PLANI ──────────────────────────────────────────────── */
const yazBaslik = (x) => x.k === 'oo' ? '1. sınıfa başlayacaklar' : `${x.ad}ı bitirenler`;
const yazUst = (yer, h1, lead, ek = '') => `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › ${yer ? '<a href="/yaz-plani">Yaz planı</a> › ' + yer : '<a href="/icerik">İçerik</a> › Yaz planı'}</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>${h1}</h1><p class="lead">${lead}</p></div>${ek}
  </div></section>`;
const yazNav = (s) => `<nav class="flex wrap gap mt-3" aria-label="Çocuğunuzun bitirdiği sınıf">${YAZ_SINIF.map((x) => `<a class="btn ${s && x !== s ? 'btn-ghost' : 'btn-primary'}" href="/yaz-plani/${x.slug}"${x === s ? ' aria-current="page"' : ''}>${x.ad}</a>`).join('')}</nav>`;
function yazHub() {
  return page({
    title: 'Yaz Planı: Sekiz Hafta, Günde 10 Dakika Matematik | ABMATO',
    desc: 'Okul öncesi ve 1–4. sınıf için sekiz haftalık yaz matematik planı. Haftada üç gün, günde yaklaşık 10 dakika: bir etkinlik, bir oyun, yolda ya da sofrada bir küçük iş. Ücretsiz, yazdırılabilir.',
    canonical: SITE + '/yaz-plani',
    body: `${yazUst('', 'Sekiz haftalık yaz planı', 'Haftada üç gün, günde yaklaşık 10 dakika. Çocuğunuzun bitirdiği sınıfı seçin.', yazNav())}
  <section class="section"><div class="container container--narrow">
    <h2>Bir hafta nasıl geçer?</h2>
    <div class="steps mt-3">
      <div class="step"><div class="step__n">1</div><div><h3>Elle</h3><p>Evdeki eşyalarla kısa bir etkinlik. Adımları hazır.</p></div></div>
      <div class="step"><div class="step__n">2</div><div><h3>Oyunla</h3><p>Aynı konunun oyununu telefonda birlikte oynarsınız.</p></div></div>
      <div class="step"><div class="step__n">3</div><div><h3>Yazın içinde</h3><p>Yolda, sofrada, parkta küçük bir iş. Çocuğunuza soracağınız cümle yazılı.</p></div></div>
    </div>
    <h2 class="mt-4">Aklınızda olsun</h2>
    <ul class="prose mt-2"><li>Kâğıt ödevi yok, tatile gitmek de gerekmez.</li><li>Günlerin sırası sizin. Kaçırdığınız günü telafi etmeyin, kaldığınız yerden sürdürün.</li><li>Yanlış bulursa önce “Nasıl buldun?” deyin.</li><li>Yarıyıl tatili için ayrı bir plan var: <a href="/yariyil-plani">iki haftalık yarıyıl planı</a>.</li></ul>
    <div class="note note--green mt-4"><span class="ni" aria-hidden="true">🔎</span><div><strong>Neden böyle bir plan?</strong> ${YAZ_DAYANAK} <a href="https://doi.org/10.3102/0162373716662339" rel="noopener">Araştırmanın künyesi</a></div></div>
  </div></section>`,
  });
}
/** Planın bir haftası: yaz ve yarıyıl sayfaları paylaşır */
const tatilHafta = (P, k, H = 'h2') => (x, i) => {
  const kucuk = 'style="font-size:.88rem;font-weight:700;color:var(--ink-2);margin:0"', a = ACT_BY_ID.get(x.e), alt = H === 'h2' ? 'h3' : 'h4';
  return `<article class="card mt-3"${H === 'h2' ? ` id="hafta-${i + 1}" style="scroll-margin-top:90px"` : ''}>
      <p ${kucuk}>${i + 1}. hafta</p><${H} style="font-size:1.35rem">${escH(x.ad)}</${H}>
      <div class="mt-3"><p ${kucuk}>Elle · ${a.dur} dk</p><p>${etkLink(x.e)}</p></div>
      <div class="mt-3"><p ${kucuk}>Oyunla · 3–5 dk</p><p>${oyunLink(x.o, yazYas(k))}</p></div>
      <div class="mt-3" style="border-top:1px solid var(--line);padding-top:.9rem"><p ${kucuk}>${P.gun3}</p><${alt} style="font-size:1.12rem"><span aria-hidden="true">${x.i}</span> ${escH(x.d)}</${alt}>
        <p class="mt-2">${escH(x.yap)}</p><p style="font-weight:700;font-size:1.05rem">“${escH(x.sor)}”</p><p class="muted">${escH(x.y)}</p>${x.dk ? `<p><strong>Dikkat:</strong> ${escH(x.dk)}</p>` : ''}
        <details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700;color:var(--green-d)">Okuldaki karşılığı ▾</summary>${bagListe(x.prog)}</details></div>
    </article>`;
};
function yazSayfa(s) {
  return page({
    title: `${s.k === 'oo' ? '1. Sınıfa Başlayacaklar' : s.ad.replace('sınıf', 'Sınıf') + 'ı Bitirenler'} için Yaz Matematik Planı | ABMATO`,
    desc: `${yazBaslik(s)} için sekiz haftalık yaz matematik planı: ${YAZ[s.k].slice(0, 4).map((x) => x.ad.replace(/[?,]/g, '').toLocaleLowerCase('tr')).join(', ')} ve dahası. Haftada üç gün, günde yaklaşık 10 dakika.`,
    canonical: `${SITE}/yaz-plani/${s.slug}`,
    body: `${yazUst(s.ad, `Yaz planı: ${yazBaslik(s)}`, 'Haftada üç gün, günde yaklaşık 10 dakika. Kâğıt ödevi yok.', `<div class="hero-cta mt-3"><a class="btn btn-primary btn-lg" href="/app/#yaz-plani=${s.k}">Uygulamada aç →</a><a class="btn btn-ghost btn-lg" href="/yaz-plani/${s.slug}.pdf"><span aria-hidden="true">⬇</span> Yazdır (PDF)</a></div>`)}
  <section class="section" style="padding-block:1.2rem 2.4rem"><div class="container container--narrow">
    ${s.k === 'oo' ? '<div class="note note--green"><span class="ni" aria-hidden="true">🌱</span><div>Bu plan 60–72 aylık, 1. sınıfa başlayacak çocuğa göre. Çocuğunuz daha küçükse haftada yalnız “Elle” gününü yapın. Ne beklemeli? <a href="/birinci-sinifa-baslarken">1. sınıfa başlarken</a></div></div>' : ''}
    ${YAZ[s.k].map(tatilHafta(TATIL.yaz, s.k)).join('')}
    <p class="mt-4"><strong>Sıra sizin.</strong> Günleri istediğiniz gibi değiştirin. Kaçırdığınız günü telafi etmeyin, kaldığınız yerden sürdürün.</p>
    <h2 class="mt-4" style="font-size:1.2rem">Başka bir sınıf</h2>${yazNav(s)}
    <p class="muted mt-4" style="font-size:.9rem">Program bağlarını ABMATO ekibi kurmuştur; MEB onayı değildir.</p></div></section>`,
  });
}

/* ── YARIYIL PLANI: tek sayfa, beş düzey ─────────────────────── */
function yariyilSayfa() {
  const P = TATIL.yariyil;
  return page({
    title: 'Yarıyıl Planı: İki Hafta, Günde 10 Dakika Matematik | ABMATO',
    desc: 'Okul öncesi ve 1–4. sınıf için iki haftalık yarıyıl (sömestr) tatili matematik planı. İlk dönemin konularından, haftada üç gün, günde yaklaşık 10 dakika. Ücretsiz, yazdırılabilir.',
    canonical: SITE + P.adres,
    body: `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)"><div class="container container--narrow">
    <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Yarıyıl planı</nav>
    <div class="section-head" style="margin:1rem 0 0"><h1>İki haftalık yarıyıl planı</h1><p class="lead">İlk dönemin konularından. Haftada üç gün, günde yaklaşık 10 dakika. Çocuğunuzun okuduğu sınıfı seçin.</p></div>
    <nav class="flex wrap gap mt-3" aria-label="Çocuğunuzun okuduğu sınıf">${YAZ_SINIF.map((x) => `<a class="btn btn-primary" href="#${x.slug}">${x.ad}</a>`).join('')}</nav>
  </div></section>
  <section class="section" style="padding-block:1.4rem 2.4rem"><div class="container container--narrow">
    <ul class="prose"><li>Karne nasıl olursa olsun önce dinlensin. Plan ceza ya da telafi değildir; bir haftasını yapmak da yeter.</li><li>Kâğıt ödevi yok, tatile gitmek de gerekmez.</li><li>İşlenmemiş bir konu çıkarsa atlayın.</li><li>Yanlış bulursa önce “Nasıl buldun?” deyin.</li></ul>
    ${YAZ_SINIF.map((s) => `<section id="${s.slug}" class="mt-4" style="scroll-margin-top:90px"><h2>${s.ad}</h2>
      ${s.k === 'oo' ? `<p class="muted">${P.oo}</p>` : ''}
      <div class="flex wrap gap mt-2"><a class="btn btn-primary" href="/app/#yariyil-plani=${s.k}" aria-label="${s.ad} planını uygulamada aç">Uygulamada aç →</a><a class="btn btn-ghost" href="${P.adres}/${s.slug}.pdf" aria-label="${s.ad} planını yazdır, PDF"><span aria-hidden="true">⬇</span> Yazdır (PDF)</a></div>
      ${P.L[s.k].map(tatilHafta(P, s.k, 'h3')).join('')}</section>`).join('')}
    <div class="note note--green mt-4"><span class="ni" aria-hidden="true">🔎</span><div><strong>Neden böyle bir plan?</strong> ${P.dayanak} <a href="https://doi.org/10.1007/s10648-025-10035-1" rel="noopener">Araştırmanın künyesi</a></div></div>
    <p class="mt-4">Yaz tatili için: <a href="/yaz-plani">sekiz haftalık yaz planı</a>.</p>
    <p class="muted mt-3" style="font-size:.9rem">Program bağlarını ABMATO ekibi kurmuştur; MEB onayı değildir.</p></div></section>`,
  });
}

/* ── İÇERİK MERKEZİ (hub) ────────────────────────────────────── */
function hub() {
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › İçerik</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Bütün içerik</h1>
        <p class="lead">Uygulamayı kurmadan hepsini burada okuyabilirsiniz.</p>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="grid grid-3">
        <a class="card card-hover yatay" href="/maarif-modeli"><div class="card__icon" aria-hidden="true">🎓</div><div><h2>Maarif Modeli</h2><p>Okulda ne öğreniliyor? Yaş ve sınıfa göre öğrenme çıktıları, aile diliyle ve etkinlikleriyle.</p></div></a>
        <a class="card card-hover yatay" href="/evde-destek"><div class="card__icon" aria-hidden="true">🏠</div><div><h2>Evde Destek</h2><p>Sayma, toplama, şekil, ölçme: 20 konuda sıradaki basamağı görün.</p></div></a>
        <a class="card card-hover yatay" href="/etkinlikler"><div class="card__icon" aria-hidden="true">📚</div><div><h2>Etkinlikler</h2><p>Yaşa ve konuya göre ${ACTIVITIES.length} etkinlik, yazdırılabilir kartlarıyla.</p></div></a>
        <a class="card card-hover yatay" href="/beceri-koprusu"><div class="card__icon" aria-hidden="true">🧱</div><div><h2>Beceri Köprüsü</h2><p>Sayılarla zorlanan çocuk için ${SB_MODULLER.length} adım: önce nesne, sonra çizim, sonra sayı.</p></div></a>
        <a class="card card-hover yatay" href="/gunun-ani"><div class="card__icon" aria-hidden="true">⏳</div><div><h2>Günün Anı</h2><p>Sofrada, yolda, markette: malzemesiz, en çok ${AN_SURE} dakikalık sorular.</p></div></a>
        <a class="card card-hover yatay" href="/sayi-sohbeti"><div class="card__icon" aria-hidden="true">💬</div><div><h2>Sayı Sohbeti</h2><p>Mutfakta, yolda, markette sorabileceğiniz ${MATH_TALK_EXTENDED.length} soru.</p></div></a>
        <a class="card card-hover yatay" href="/takildiginizda"><div class="card__icon" aria-hidden="true">🛟</div><div><h2>Takıldığınızda</h2><p>Ödev, anlaşılmayan problem, sık yanlışlar, çarpım tablosu.</p></div></a>
        <a class="card card-hover yatay" href="/birinci-sinifa-baslarken"><div class="card__icon" aria-hidden="true">🎒</div><div><h2>1. sınıfa başlarken</h2><p>Ne beklemeli, okul nereden başlar? Sekiz küçük oyun.</p></div></a>
        <a class="card card-hover yatay" href="/derine-inme"><div class="card__icon" aria-hidden="true">🐳</div><div><h2>Derine İnme</h2><p>Konuyu çabuk kavrayan çocuk için ${DRN.derinHepsi().length} düşündürücü soru.</p></div></a>
        <a class="card card-hover yatay" href="/aksam-sorulari"><div class="card__icon" aria-hidden="true">🌙</div><div><h2>Akşam Soruları</h2><p>Yatmadan önce kısa bir öykü ve üç yaş düzeyine birer soru.</p></div></a>
        <a class="card card-hover yatay" href="/okusay"><div class="card__icon" aria-hidden="true">📚</div><div><h2>OkuSay Öyküleri</h2><p>Önce öykü, sonra evde: aynı konunun etkinliği ve oyunu.</p></div></a>
        <a class="card card-hover yatay" href="/yariyil-plani"><div class="card__icon" aria-hidden="true">❄️</div><div><h2>Yarıyıl Planı</h2><p>İki hafta, haftada üç gün, günde 10 dakika. Okuduğu sınıfa göre.</p></div></a>
        <a class="card card-hover yatay" href="/yaz-plani"><div class="card__icon" aria-hidden="true">☀️</div><div><h2>Yaz Planı</h2><p>Sekiz hafta, haftada üç gün, günde 10 dakika. Bitirdiği sınıfa göre.</p></div></a>
        <a class="card card-hover yatay" href="/akademi"><div class="card__icon" aria-hidden="true">📖</div><div><h2>Ebeveyn Akademisi</h2><p>${OKUMA.length} kısa okuma: kaygı, evde ortam, öğretmenle iş birliği.</p></div></a>
        <a class="card card-hover yatay" href="/hikayeler"><div class="card__icon" aria-hidden="true">🌟</div><div><h2>Aile Öyküleri</h2><p>${OYKULER.length} kurgusal örnek: evde küçük bir soru nasıl sorulur?</p></div></a>
        <a class="card card-hover yatay" href="/diskalkuli"><div class="card__icon" aria-hidden="true">🔍</div><div><h2>Diskalkuli Rehberi</h2><p>Gözlem maddeleri, evde destek ve RAM süreci.</p></div></a>
        <a class="card card-hover yatay" href="/ozellikler"><div class="card__icon" aria-hidden="true">🧭</div><div><h2>Uygulamada neler var?</h2><p>Oyunlar, haftalık plan, öğretmen notu.</p></div></a>
        <a class="card card-hover yatay" href="/app/"><div class="card__icon" aria-hidden="true">📲</div><div><h2>Telefona ekleyin</h2><p>İnternet yokken de çalışır, yaptıklarınızı kaydeder.</p></div></a>
      </div>
    </div>
  </section>`;

  return page({
    title: 'İçerik Merkezi — Etkinlikler, Beceri Köprüsü, Sohbet | ABMATO',
    desc: 'ABMATO içeriğini tarayıcıda takip edin: etkinlikler, 20 beceri modülü ve sohbet kartları. İndirmeden, geniş ve sade web sayfalarıyla.',
    canonical: SITE + '/icerik',
    body,
  });
}

/* ── EBEVEYN AKADEMİSİ ve AİLE ÖYKÜLERİ ── içerik: js/data/akademi.js (uygulama ile ortak) */
const OKUMA = AKADEMI.filter((m) => !m.isSpecial);

/* ── EBEVEYN AKADEMİSİ sayfası ───────────────────────────────── */
function academy() {
  const dug = ([ad, , url]) => (url ? `<a class="btn btn-soft btn-sm" href="${url}">${escH(ad)} →</a>` : '');
  const sections = AKADEMI_BOLUM.map((ad, i) => `<section class="section" style="padding-block:1.6rem"><div class="container container--narrow">
      <div class="sb-sec"><h2>${ad}</h2></div>
      <div class="mt-3">${OKUMA.filter((m) => m.bolum === i).map((m) => `<details class="acc" id="${m.id}">
        <summary><span><span aria-hidden="true">${m.emoji}</span> ${escH(m.title)} <span class="muted" style="font-weight:600">· ${escH(m.sub)}</span></span></summary>
        <div class="acc-body">${okumaHtml(m, dug)}</div></details>`).join('\n')}</div></div></section>`).join('\n');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Ebeveyn Akademisi</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Ebeveyn Akademisi</h1>
        <p class="lead">Bir dakikalık ${OKUMA.length} okuma. Her birinin sonunda yapılacak tek bir iş var.</p>
      </div>
    </div>
  </section>
  ${sections}
  <section class="section">
    <div class="container container--narrow">
      <div class="section-head"><h2>İlgili bölümler</h2></div>
      <div class="grid grid-3">
        <a class="card card-hover yatay" href="/diskalkuli"><div class="card__icon" aria-hidden="true">🔍</div><div><h3>Diskalkuli Rehberi</h3><p>Nelere dikkat edilir, kime başvurulur?</p></div></a>
        <a class="card card-hover yatay" href="/gunun-ani"><div class="card__icon" aria-hidden="true">⏳</div><div><h3>Günün Anı</h3><p>Sofrada, yolda, markette: malzemesiz, en çok ${AN_SURE} dakikalık sorular.</p></div></a>
        <a class="card card-hover yatay" href="/sayi-sohbeti"><div class="card__icon" aria-hidden="true">💬</div><div><h3>Sayı Sohbeti</h3><p>Günlük hayatta hazır sorular.</p></div></a>
        <a class="card card-hover yatay" href="/hikayeler"><div class="card__icon" aria-hidden="true">🌟</div><div><h3>Aile Öyküleri</h3><p>Farklı koşullardan kurgusal örnekler.</p></div></a>
      </div>
    </div>
  </section>
  <section class="section section--raised">
    <div class="container cta-band"><div class="card">
      <h2>Okuduğunuzu bu akşam deneyin</h2>
      <p class="mt-2">Uygulama çocuğunuzun yaşına göre tek bir soru önerir. Kayıt istemez.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/ebeveyn">Pratik rehber</a></div>
    </div></div>
  </section>`;

  return page({
    title: 'Ebeveyn Akademisi — Evde Matematik İçin Kısa Okumalar | ABMATO',
    desc: 'Yanıtı değil soruyu vermek, matematikten çekinmek, öğretmenle konuşmak, RAM’a başvurmak: ebeveynler için bir dakikalık okumalar. Ücretsiz.',
    canonical: SITE + '/akademi',
    body,
  });
}

/* ── BAŞARI HİKAYELERİ sayfası ───────────────────────────────── */
function storiesPage() {
  const cards = OYKULER.map((x) => oykuHtml(x, 2)).join('\n');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Aile Öyküleri</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Aile öyküleri</h1>
        <p class="lead">Sofrada, durakta, bahçede bir soru nasıl sorulur, nasıl beklenir? Sekiz kısa konuşma.</p>
      </div>
      <div class="note note--amber" style="max-width:820px"><span class="ni" aria-hidden="true">📌</span><div>Bu öyküler <strong>kurgusaldır</strong>; gerçek kişileri anlatmaz.</div></div>
    </div>
  </section>
  <section class="section">
    <div class="container"><div class="grid grid-3">${cards}</div></div>
  </section>
  <section class="section section--green">
    <div class="container container--narrow text-center">
      <h2>Sıradaki öykü sizin evden</h2>
      <p class="lead" style="margin-inline:auto">Şu an ne yapıyorsunuz? O işin içinden bir soru seçin.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/gunun-ani">Bir soru seçin →</a><a class="btn btn-outline-dark btn-lg" href="/app/">Uygulamayı Aç</a></div>
    </div>
  </section>`;

  return page({
    title: 'Aile Öyküleri — Kurgusal Örnekler | ABMATO',
    desc: "Sofrada, durakta, bahçede matematik sorusu nasıl sorulur? Sekiz kısa, kurgusal aile konuşması.",
    canonical: SITE + '/hikayeler',
    body,
  });
}

/* ── EVDE DESTEK: konu konu basamaklar; her basamak bir öğrenme çıktısına bağlıdır (js/data/basamak-program.js) ── */
const HT_CAT = {
  gunluk: { ad: 'Günlük hayatta',       emoji: '🏠', pill: 'pill--amber' },
  oyun:   { ad: 'Oyunla',               emoji: '🎲', pill: 'pill--blue' },
  yaprak: { ad: 'Masa başında',   emoji: '📝', pill: '' },
};

function htActBlock(cat, a) {
  if (!a) return '';
  const c = HT_CAT[cat];
  const steps = (a.adim || []).map((s, i) => `<div class="step"><div class="step__n">${i + 1}</div><div><p>${escH(s)}</p></div></div>`).join('');
  return `<div class="ht-act" style="margin:.9rem 0;padding-top:.6rem;border-top:1px dashed var(--line,#e5e7eb)">
        <div class="flex wrap gap" style="margin-bottom:.35rem"><span class="pill ${c.pill}">${c.emoji} ${c.ad}</span><strong>${escH(a.t || '')}</strong></div>
        ${steps ? `<div class="steps mt-1">${steps}</div>` : ''}
        ${a.soyle ? `<div class="note note--green mt-1"><span class="ni" aria-hidden="true">🗣️</span><div><strong>Şunu söyleyin:</strong> ${escH(a.soyle)}</div></div>` : ''}
        ${a.isaret ? `<p class="mt-1"><strong>Olduğunu nasıl anlarım?</strong> ${escH(a.isaret)}</p>` : ''}
        ${basamakDikkat(a) ? `<p class="note note--amber mt-1"><b>Dikkat:</b> ${escH(basamakDikkat(a))}</p>` : ''}
      </div>`;
}

/** Basamağın kapalıyken de okunan satırı: çocuk o basamağı yapınca ne görülür? */
const gorulen = (l, k) => { const x = (l.gunluk?.isaret || l.oyun?.isaret || '').replace(/^Çocuk /, ''); return x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) + (ORNEK[k]?.[l.order] ? ' ' + ORNEK[k][l.order] : ''); };

/** Basamağın Maarif Modeli’ndeki karşılığı: aile diliyle anlatımı ve programdaki yeri */
const basamakProg = (key, i) => { const x = BASAMAK_PROG[key][i]; return `<p class="note mt-1"><span><b>Okuldaki karşılığı:</b> ${escH(veliDili(x.kod, x.yas))} <a href="${x.yas ? ciktiHref(x.kod, x.yas) : ciktiHref(x.kod)}" style="white-space:nowrap">${x.yas ? yasAd(x.yas) : x.kod[4] + '. sınıf'}</a><br><span class="muted" style="font-size:.88rem">${escH(kodBilesen(x))}</span></span></p>`; };

function evdeDestekTrajectory(key) {
  const t = HOME_TRAJ.trajectories[key], [ikon, ad, ne] = BASAMAK[key];
  const accs = t.levels.map((l, i) => `<details class="acc">
        <summary><span><span class="muted" style="font-weight:600">${l.order}. basamak</span> · ${escH(gorulen(l, key))}</span></summary>
        <div class="acc-body">${['gunluk', 'oyun', 'yaprak'].map((c) => htActBlock(c, l[c])).join('')}${key === 'add' ? `<p class="note note--green mt-1"><b>Aynı basamak, çıkarmayla:</b> ${escH(CIKARMA[l.order - 1])}</p>` : ''}${basamakProg(key, i)}</div>
      </details>`).join('\n');
  const acts = activitiesForTraj(key);
  const pk = programKodlari(TRAJ_PROG[key]), no = (k) => k.replace(/\d+/g, (n) => n.padStart(2, '0'));
  const kodlar = [...new Set([...pk.oo, ...pk.il, ...BASAMAK_PROG[key].map((x) => x.kod)])].sort((a, b) => (no(a) < no(b) ? -1 : 1));
  const progSection = `<section class="section" style="padding-block:1rem"><div class="container container--narrow">
      <h2>Okuldaki karşılığı</h2>
      <p class="muted mt-2">Bu konu, <a href="/maarif-modeli">Maarif Modeli</a> okul öncesi ve ilkokul matematik programlarında şu öğrenmelerde geçer. Her basamağın karşılığı kendi içinde de yazar.</p>
      <ul class="prose mt-2">${kodListesi(kodlar)}</ul>
    </div></section>`;
  const actSection = acts.length ? `<section class="section" style="padding-block:1rem"><div class="container container--narrow">
      <div class="sb-sec"><h2>Bu konuda hazır etkinlikler</h2></div>
      <p class="muted mt-2">Hepsinin malzemesi, adımları ve indirilebilir PDF’i var.</p>
      <div class="grid grid-2 mt-3">${acts.map((a) => { const tt = ACT_TRAJ[a.id].traj.find((x) => x.traj === key) || {}; return `<a class="card ht-card" href="/etkinlikler/${a.id}" style="display:block;text-decoration:none"><div class="flex wrap gap" style="margin-bottom:.7rem;gap:.4rem">${ACT_TRAJ[a.id].primary === key ? '<span class="pill pill--purple">Asıl konusu</span>' : ''}<span class="pill pill--amber">${lvlLabel(tt.levels || [])}</span><span class="pill">⏱ ${a.dur} dk</span></div><h3 style="margin:.2rem 0">${a.emoji} ${escH(a.title)}</h3><p class="muted" style="margin:0">${escH(a.desc)}</p></a>`; }).join('')}</div>
    </div></section>` : '';
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › <a href="/evde-destek">Evde Destek</a> › ${escH(ad)}</nav>
      <div class="section-head" style="margin:1rem 0 0">
        <h1>${ikon} ${escH(ad)}</h1>
        <p class="lead">${escH(ne)}. ${t.levels.length} basamak; her birinde günlük hayatta, oyunla ve masa başında yapabileceğiniz birer etkinlik var.</p>
      </div>
      <div class="note note--green" style="max-width:820px"><span class="ni" aria-hidden="true">🧭</span><div><strong>Nasıl kullanılır:</strong> Her satır, o basamağı yapan çocukta ne göreceğinizi söyler. Çocuğunuzun rahat yaptığı son satırı bulun, bir sonrakini açın. Ne yapacağınız ve ne soracağınız içinde.</div></div>
    </div>
  </section>
  <section class="section" style="padding-block:1.6rem"><div class="container container--narrow"><div class="mt-2">${accs}</div></div></section>
  ${actSection}
  ${progSection}
  <section class="section section--raised"><div class="container cta-band"><div class="card">
    <h2>Nereden başlayacağınızı bilmiyor musunuz?</h2>
    <p class="mt-2">Rahat yaptığı bir basamaktan başlayın, sırayla ilerleyin. Takıldığı yer şimdilik çalışacağınız yerdir.</p>
    <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/#basamak=${key}">Uygulamada işaretleyin →</a><a class="btn btn-outline-dark btn-lg" href="/evde-destek">Bütün konular</a></div>
  </div></div></section>`;
  return page({
    title: `${ad.replace(/\?$/, '')} — basamak basamak ev etkinlikleri | ABMATO`,
    desc: `${ne}. ${t.levels.length} basamak; her birinde günlük hayatta, oyunla ve masa başında yapılacak birer ev etkinliği ve Maarif Modeli’ndeki karşılığı.`,
    canonical: SITE + '/evde-destek/' + key,
    body,
  });
}

function evdeDestek() {
  const sections = BASAMAK_TEMA.map(([tema, konular]) => {
    const cards = konular.map((key) => `<a class="card ht-card" href="/evde-destek/${key}" style="display:block;text-decoration:none">
        <h3 style="margin:.2rem 0">${BASAMAK[key][0]} ${escH(BASAMAK[key][1])}</h3>
        <p class="muted" style="margin:0">${escH(BASAMAK[key][2])} · ${HOME_TRAJ.trajectories[key].levels.length} basamak</p>
      </a>`).join('\n');
    return `<section class="section" style="padding-block:1.4rem"><div class="container">
      <div class="sb-sec"><h2>${escH(temaAdi(`MAT.1.${tema}`))}</h2></div>
      <div class="grid grid-3 mt-3">${cards}</div>
    </div></section>`;
  }).join('\n');
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Evde Destek</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:860px">
        <h1>Çocuğum hangi basamakta?</h1>
        <p class="lead">20 konu, 223 basamak. Konuyu açın, çocuğunuzun rahat yaptığı son basamağı bulun, bir sonrakini deneyin.</p>
      </div>
    </div>
  </section>
  ${sections}
  <section class="section" style="padding-block:1.4rem 2.4rem"><div class="container"><div class="note" style="max-width:820px"><span class="ni" aria-hidden="true">🏫</span><div><strong>Okulla bağı.</strong> Konular, Maarif Modeli matematik programlarının temalarına göre sıralandı. Her basamağın içinde bağlı olduğu öğrenme çıktısı yazar; bağı ABMATO ekibi kurdu, MEB onayı değildir. Basamakların sırası çocuk gelişimi araştırmalarından uyarlandı (Clements ve Sarama).</div></div></div></section>`;
  return page({
    title: 'Evde Destek — 20 konuda, 223 basamakta ev etkinlikleri | ABMATO',
    desc: 'Çocuğunuz hangi basamakta? 20 konu, 223 basamak. Her basamakta günlük hayatta, oyunla ve masa başında yapılacak kısa ev etkinlikleri.',
    canonical: SITE + '/evde-destek',
    body,
  });
}

/* ── Ana üretim fonksiyonu ───────────────────────────────────── */
export async function generateContent(DIST) {
  const routes = [];
  const write = async (rel, html) => { await writeFile(join(DIST, rel), html, 'utf8'); };

  await write('icerik.html', hub());
  routes.push('/icerik');
  await write('etkinlikler.html', activitiesIndex());
  routes.push('/etkinlikler');
  await write('beceri-koprusu.html', skillBridge());
  routes.push('/beceri-koprusu');
  await write('sayi-sohbeti.html', mathTalk());
  routes.push('/sayi-sohbeti');
  await write('takildiginizda.html', rehberSayfa());
  routes.push('/takildiginizda');
  await write('gunun-ani.html', anSayfa()); routes.push('/gunun-ani');
  await mkdir(join(DIST, 'derine-inme'), { recursive: true });
  await write('derine-inme.html', derinSayfa());
  routes.push('/derine-inme');
  for (const [g, ad] of DRN.DERIN_SINIF) { await write(`derine-inme/${g}-sinif.html`, derinSinifSayfa(g, ad)); routes.push(`/derine-inme/${g}-sinif`); }
  await write('birinci-sinifa-baslarken.html', birinciSayfa());
  routes.push('/birinci-sinifa-baslarken');
  await write('diskalkuli.html', diskalkuliSayfa()); // adresi site haritasının sabit listesinde
  await write('aksam-sorulari.html', aksamSorulari());
  routes.push('/aksam-sorulari');
  await mkdir(join(DIST, 'yaz-plani'), { recursive: true });
  await write('yariyil-plani.html', yariyilSayfa());
  routes.push('/yariyil-plani');
  await write('yaz-plani.html', yazHub());
  routes.push('/yaz-plani');
  for (const s of YAZ_SINIF) { await write(`yaz-plani/${s.slug}.html`, yazSayfa(s)); routes.push(`/yaz-plani/${s.slug}`); }
  await write('akademi.html', academy());
  routes.push('/akademi');
  await write('hikayeler.html', storiesPage());
  routes.push('/hikayeler');

  await write('maarif-modeli.html', maarifHub());
  routes.push('/maarif-modeli');
  await mkdir(join(DIST, 'maarif-modeli'), { recursive: true });
  for (const p of PROG_SAYFA) {
    await write(`maarif-modeli/${p.slug}.html`, maarifSayfa(p));
    routes.push(`/maarif-modeli/${p.slug}`);
  }
  await write('okusay.html', okusaySayfa());
  routes.push('/okusay');

  await mkdir(join(DIST, 'ogretmenler'), { recursive: true });
  await write('malzemeler.html', malzemeSayfa());
  routes.push('/malzemeler');
  await write('ogretmenler.html', ogretmenHub());
  routes.push('/ogretmenler');
  for (const p of PROG_SAYFA) { await write(`ogretmenler/${p.slug}.html`, ogretmenSayfa(p)); routes.push(`/ogretmenler/${p.slug}`); }
  await write('ogretmenler/aile-atolyesi.html', atolyeSayfa());
  routes.push('/ogretmenler/aile-atolyesi');
  await write('ogretmenler/konu-sirasi.html', siraSayfa());
  routes.push('/ogretmenler/konu-sirasi');
  await mkdir(join(DIST, 'ogretmenler/okuma'), { recursive: true });
  await write('ogretmenler/okuma.html', okumaHubSayfa());
  routes.push('/ogretmenler/okuma');
  for (const p of OKUMA_PAKET) await write(`ogretmenler/okuma/${p.slug}.html`, okumaPaketSayfa(p)); // site haritasına girmez

  await mkdir(join(DIST, 'etkinlikler'), { recursive: true });
  for (let i = 0; i < ACTIVITIES.length; i++) {
    const a = ACTIVITIES[i];
    await write(`etkinlikler/${a.id}.html`, activityDetail(a, ACTIVITIES[i - 1], ACTIVITIES[i + 1]));
    routes.push(`/etkinlikler/${a.id}`);
  }

  // Evde Destek — konu konu basamaklar (giriş + 20 konu sayfası)
  await write('evde-destek.html', evdeDestek());
  routes.push('/evde-destek');
  await mkdir(join(DIST, 'evde-destek'), { recursive: true });
  for (const key of Object.keys(HOME_TRAJ.trajectories)) {
    await write(`evde-destek/${key}.html`, evdeDestekTrajectory(key));
    routes.push(`/evde-destek/${key}`);
  }
  // Yayımlanan veri (ekibin öteki uygulamaları buradan çeker; CORS açık). Alan adları o uygulamalarla sözleşmedir, değiştirilmez.
  await mkdir(join(DIST, 'data'), { recursive: true });
  const enriched = JSON.parse(JSON.stringify(HOME_TRAJ));
  for (const key in enriched.trajectories) {
    enriched.trajectories[key].levels.forEach((l, i) => { l.maarif = BASAMAK_PROG[key][i]; });
    enriched.trajectories[key].activities = activitiesForTraj(key).map((a) => ({
      id: a.id, title: a.title, emoji: a.emoji, dur: a.dur, ageGroups: a.ageGroups,
      primary: ACT_TRAJ[a.id].primary === key,
      levels: (ACT_TRAJ[a.id].traj.find((t) => t.traj === key) || {}).levels,
      url: SITE + '/etkinlikler/' + a.id, pdf: SITE + '/etkinlikler/' + a.id + '.pdf',
    }));
  }
  await write('data/home-by-trajectory.json', JSON.stringify(enriched));
  await write('data/konu-baglari.json', JSON.stringify(konuBaglari()));

  return routes;
}
