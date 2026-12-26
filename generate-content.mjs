/* ═══════════════════════════════════════════════════════════════
   ABMATO — İçerik Üreticisi (generate-content.mjs)
   Uygulamanın KENDİ veri modüllerinden web sayfaları üretir.
   Tek kaynak: js/data/* — uygulama güncellenince web de güncellenir.

   Üretilenler (dist/ içine):
     /maarif-modeli          → program: yaş/sınıf → öğrenme çıktısı → etkinlik
     /etkinlikler            → etkinlik kütüphanesi (filtreli)
     /etkinlikler/<id>       → her etkinliğe geniş detay sayfası
     /beceri-koprusu         → 20 CRA modülü
     /sayi-sohbeti           → sohbet kartları (6 bağlam)
     /icerik                 → içerik merkezi (hub)
   ═══════════════════════════════════════════════════════════════ */

import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ACTIVITIES } from './js/data/activities.js';
import { SB_MODULLER, SB_BOLUM_META } from './js/skill-bridge/data.js';
import { MATH_TALK_CONTEXTS, MATH_TALK_EXTENDED, ROUTINE_TRIGGERS } from './js/data/math-talk-extended.js';
import { HOME_TRAJ } from './js/data/home-trajectory.js';
import { ACT_TRAJ } from './js/data/activity-trajectory.js';
import {
  OO_YASLAR, OO_HARF, unitsByGrade, getOutcomesByAge, getOutcomesByGrade, getOutcomeByCode, activitiesForOutcome,
  ooBilesen, veliDili, programLink, programKodlari, TRAJ_PROG, SB_PROG,
} from './js/core/tymm.js';

const SITE = 'https://abmato.com';

// Etkinlik ↔ öğrenme yörüngesi (ACT_TRAJ) yardımcıları
const TRAJ_BY_KEY = HOME_TRAJ.trajectories;
const activitiesForTraj = (key) => ACTIVITIES
  .filter((a) => ACT_TRAJ[a.id] && ACT_TRAJ[a.id].traj.some((t) => t.traj === key))
  .sort((a, b) => ((ACT_TRAJ[a.id].primary === key ? 0 : 1) - (ACT_TRAJ[b.id].primary === key ? 0 : 1)));
const lvlLabel = (lv) => (lv && lv.length && lv[1] != null && lv[1] !== lv[0]) ? `D${lv[0]}–D${lv[1]}` : `D${lv[0]}`;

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
const AGE_SHORT = { preschool: 'OÖ', grade_1: '1', grade_2: '2', grade_3: '3', grade_4: '4' };
const DIFF = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };

const escH = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => escH(s).replace(/"/g, '&quot;');

/* HTML sayfa kabuğu — build-site.mjs ortak parçaları enjekte eder */
function page({ title, desc, canonical, body, jsonld, crumb }) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<title>${escA(title)}</title>
<meta name="description" content="${escA(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escA(title)}">
<meta property="og:description" content="${escA(desc)}">
<meta property="og:url" content="${canonical}">
${jsonld ? `<script type="application/ld+json">${jsonld}</script>\n` : ''}<!--#head-->
</head>
<body>
<a class="skip-link" href="#main">İçeriğe geç</a>
<!--#header-->
<main id="main">
${body}
</main>
<!--#footer-->
</body>
</html>`;
}

const ageChips = (ageGroups) => ageGroups.map((g) => `<span class="pill">${AGE[g] || g}</span>`).join(' ');

/* ── ETKİNLİKLER: kütüphane (filtreli) ───────────────────────── */
function activitiesIndex() {
  const cards = ACTIVITIES.map((a) => {
    const text = escA([a.title, a.desc, (a.tags || []).join(' ')].join(' ').toLowerCase());
    const ages = a.ageGroups.join(' ');
    const at = ACT_TRAJ[a.id];
    const trajKeys = at ? at.traj.map((t) => t.traj).join(' ') : '';
    const primName = at && TRAJ_BY_KEY[at.primary] ? TRAJ_BY_KEY[at.primary].name : '';
    return `<div class="ac-card-wrap" data-cat="${a.category}" data-age="${ages}" data-traj="${trajKeys}" data-text="${text}">
      <a class="ac-card" href="/etkinlikler/${a.id}">
        <span class="ac-emoji" aria-hidden="true">${a.emoji}</span>
        <span class="ac-cat">${CAT[a.category]?.emoji || ''} ${escH(CAT[a.category]?.ad || a.category)}</span>
        <h3>${escH(a.title)}</h3>
        <p>${escH(a.desc)}</p>
        <div class="ac-meta">${a.ageGroups.map((g) => `<span class="tag">${AGE_SHORT[g] || g}</span>`).join('')}<span class="tag">⏱ ${a.dur} dk</span>${a.anxFriendly ? '<span class="tag tag-ok">🌿 kaygı dostu</span>' : ''}${primName ? `<span class="tag" style="background:#ede9fe;color:#5b21b6">🎯 ${escH(primName)}</span>` : ''}</div>
      </a>
      <a class="ac-pdf" href="/etkinlikler/${a.id}.pdf" download title="Bu etkinliği PDF indir" aria-label="PDF indir">PDF</a>
    </div>`;
  }).join('\n');

  const catButtons = Object.entries(CAT).map(([k, v]) =>
    `<button type="button" class="fchip" data-filter-cat="${k}">${v.emoji} ${escH(v.ad)}</button>`).join('');
  const trajOptions = Object.entries(HT_STRAND).map(([sk, sm]) => {
    const keys = Object.keys(TRAJ_BY_KEY).filter((k) => TRAJ_BY_KEY[k].strand === sk);
    if (!keys.length) return '';
    return `<optgroup label="${sm.emoji} ${escH(sm.ad)}">` + keys.map((k) => `<option value="${k}">${escH(TRAJ_BY_KEY[k].name)}</option>`).join('') + '</optgroup>';
  }).join('');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Etkinlikler</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <span class="eyebrow">${ACTIVITIES.length} etkinlik · 12 kategori</span>
        <h1>Etkinlik kütüphanesi</h1>
        <p class="lead">Her etkinlik; malzeme listesi, adım adım yönerge, “nasıl soracağım?” ipucu ve okuldaki karşılığıyla (Maarif Modeli öğrenme çıktıları). Çoğu evde bulunan malzemelerle, 5–20 dakikada. <strong>Her birini yazdırılabilir PDF olarak indirebilirsiniz.</strong></p>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:1.5rem">
    <div class="container">
      <div class="filterbar">
        <input type="search" id="ac-search" class="fsearch" placeholder="🔎 Etkinlik ara… (ör. kesir, market, sayma, fasulye)" aria-label="Etkinlik ara">
        <div class="fchips" role="group" aria-label="Kategori filtresi">
          <span class="fchips-label">Kategori</span>
          <button type="button" class="fchip is-active" data-filter-cat="all">Tümü</button>
          ${catButtons}
        </div>
        <div class="fchips" role="group" aria-label="Yaş filtresi">
          <span class="fchips-label">Yaş</span>
          <button type="button" class="fchip fchip-age is-active" data-filter-age="all">Tümü</button>
          <button type="button" class="fchip fchip-age" data-filter-age="preschool">Okul Öncesi</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_1">1. Sınıf</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_2">2. Sınıf</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_3">3. Sınıf</button>
          <button type="button" class="fchip fchip-age" data-filter-age="grade_4">4. Sınıf</button>
        </div>
        <div class="fchips" role="group" aria-label="Yörünge filtresi">
          <span class="fchips-label">Yörünge</span>
          <select id="ac-traj" aria-label="Öğrenme yörüngesine göre filtrele" style="padding:.5rem .7rem;border:1px solid var(--line,#d1d5db);border-radius:8px;font:inherit;background:#fff;max-width:100%">
            <option value="all">Tüm öğrenme yörüngeleri</option>
            ${trajOptions}
          </select>
        </div>
      </div>
      <p class="muted mt-2" id="ac-count" aria-live="polite"></p>
      <div class="ac-grid" id="ac-grid">
${cards}
      </div>
      <p class="muted text-center mt-4" id="ac-empty" style="display:none">Bu filtreye uygun etkinlik bulunamadı.</p>
    </div>
  </section>

  <section class="section section--raised">
    <div class="container cta-band">
      <div class="card">
        <h2>İnteraktif sürüm uygulamada</h2>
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
    var cat='all', age='all', traj='all';
    function apply(){
      var q=(search.value||'').trim().toLowerCase(), n=0;
      cards.forEach(function(c){
        var okCat = cat==='all' || c.getAttribute('data-cat')===cat;
        var okAge = age==='all' || c.getAttribute('data-age').split(' ').indexOf(age)>-1;
        var okTraj = traj==='all' || (c.getAttribute('data-traj')||'').split(' ').indexOf(traj)>-1;
        var okText = !q || c.getAttribute('data-text').indexOf(q)>-1;
        var show = okCat && okAge && okTraj && okText;
        c.style.display = show ? '' : 'none';
        if(show) n++;
      });
      count.textContent = n + ' etkinlik gösteriliyor';
      empty.style.display = n? 'none':'block';
    }
    function bind(sel, set){
      document.querySelectorAll(sel).forEach(function(b){
        b.addEventListener('click', function(){
          document.querySelectorAll(sel).forEach(function(x){x.classList.remove('is-active')});
          b.classList.add('is-active'); set(b); apply();
        });
      });
    }
    bind('[data-filter-cat]', function(b){ cat=b.getAttribute('data-filter-cat'); });
    bind('[data-filter-age]', function(b){ age=b.getAttribute('data-filter-age'); });
    if(trajSel)trajSel.addEventListener('change', function(){ traj=trajSel.value; apply(); });
    search.addEventListener('input', apply); apply();
  })();
  </script>`;

  return page({
    title: 'Etkinlik Kütüphanesi — Evde Matematik Etkinlikleri | ABMATO',
    desc: 'Okul öncesi ve ilkokul için Maarif Modeli programlarıyla ilişkilendirilmiş evde matematik etkinlikleri. Kategori ve yaşa göre filtreleyin; malzeme, adımlar ve ipuçlarıyla.',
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

function ilCikti(o) {
  const acts = activitiesForOutcome(o.code);
  return `<details class="acc" id="${o.code}"><summary><span>${escH(veliDili(o.code))} <span class="muted" style="font-weight:600">· ${acts.length} etkinlik</span></span></summary>
      <div class="acc-body">
        <div class="flex wrap gap">${acts.map((x) => etkLink(x.id)).join('')}</div>
        <p class="mt-3"><strong>${o.code}</strong> ${escH(o.title)}</p>
        ${o.bullets.length ? `<ul class="prose" style="list-style:none;padding-left:0">${o.bullets.map((b) => `<li>${escH(b)}</li>`).join('')}</ul>` : ''}
      </div></details>`;
}
function ooCikti(o, y) {
  const acts = activitiesForOutcome(o.code, y);
  return `<details class="acc" id="${o.code}-${y}"><summary><span>${escH(veliDili(o.code, y))} <span class="muted" style="font-weight:600">· ${acts.length} etkinlik</span></span></summary>
      <div class="acc-body">
        <div class="flex wrap gap">${acts.map((x) => etkLink(x.id)).join('')}</div>
        <p class="mt-3"><strong>${o.code}</strong> ${escH(o.title)}</p>
        <ul class="prose" style="list-style:none;padding-left:0">${o.yas[y].map((b, i) => `<li>${OO_HARF[i]}) ${escH(b)}</li>`).join('')}</ul>
      </div></details>`;
}
function maarifSayfa(p) {
  const nav = PROG_SAYFA.map((x) => `<a class="btn ${x === p ? 'btn-primary' : 'btn-ghost'}" href="/maarif-modeli/${x.slug}"${x === p ? ' aria-current="page"' : ''}>${x.ad}</a>`).join('');
  const bolumler = p.g
    ? unitsByGrade(p.g).map((u) => `<div class="mt-4"><h2 style="font-size:1.35rem">${u.no}. ${u.ad} <span class="muted" style="font-size:.95rem;font-weight:600">· ${u.saat} ders saati</span></h2><div class="mt-2">${u.outcomes.map(ilCikti).join('')}</div></div>`).join('')
    : OO_YASLAR.map((y) => `<div class="mt-4"><h2 style="font-size:1.35rem">${yasAd(y)}</h2><div class="mt-2">${getOutcomesByAge(y).map((o) => ooCikti(o, y)).join('')}</div></div>`).join('');
  const n = p.g ? getOutcomesByGrade(p.g).length : 13;
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/maarif-modeli">Maarif Modeli</a> › ${p.ad}</nav>
      <div class="section-head" style="margin:1rem 0 0">
        <h1>${p.ad} matematik programı ve evde destek</h1>
        <p class="lead">${n} öğrenme çıktısı, aile diliyle. Birini açın; programdaki metni ve evde yapabileceğiniz etkinlikleri görün.</p>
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
    return `<a class="card card-hover" href="/maarif-modeli/${p.slug}"><h2 style="font-size:1.3rem">${p.ad}</h2><p>${n} öğrenme çıktısı · ${e} etkinlik</p><p class="muted">${p.g ? unitsByGrade(p.g).length + ' bölüm, işleniş sırasıyla' : '36–48, 48–60 ve 60–72 ay ayrı ayrı'}</p><p class="mt-2"><strong>Aç →</strong></p></a>`;
  }).join('\n');
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › Maarif Modeli</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <h1>Okulda ne öğreniliyor, evde ne yapabilirsiniz?</h1>
        <p class="lead">Türkiye Yüzyılı Maarif Modeli’nin okul öncesi ve ilkokul matematik programları, aile diliyle. Her öğrenme çıktısının yanında evde yapılacak etkinlikler var.</p>
      </div>
    </div>
  </section>
  <section class="section"><div class="container">
    <div class="grid grid-3">${kart}</div>
    <div class="note note--green mt-4" style="max-width:820px"><span class="ni" aria-hidden="true">🧭</span><div><strong>Nasıl kullanılır?</strong> Sınıfı açın, okulda işlenen temayı bulun, bir etkinlik seçin. Ayrıntısını sınıf öğretmeninize sorabilirsiniz.</div></div>
    <p class="mt-3" style="max-width:820px">Program, o yaşta ya da sınıfta beklenen öğrenmeyi anlatır. <a href="/evde-destek">Öğrenme yörüngeleri</a> ise çocuğun şu an hangi basamakta olduğunu anlamaya yarar. Çocuğunuz zorlanıyorsa sınıf düzeyinden değil, bulunduğu basamaktan başlayın.</p>
    <div style="max-width:820px">${PROG_NOT}</div>
  </div></section>`;
  return page({
    title: 'Maarif Modeli Matematik Programı ve Ev Etkinlikleri | ABMATO',
    desc: 'Türkiye Yüzyılı Maarif Modeli okul öncesi ve ilkokul matematik öğrenme çıktıları, aile diliyle anlatımı ve evde yapılacak etkinlikler.',
    canonical: SITE + '/maarif-modeli',
    body,
  });
}
/** Kod listesini aile diliyle, programdaki yerine bağlı satırlara çevirir */
const kodListesi = (kodlar) => kodlar.map((k) => `<li>${escH(veliDili(k))} <a href="${ciktiHref(k)}" style="white-space:nowrap">${k.startsWith('MAB') ? 'Okul öncesi' : k[4] + '. sınıf'} · ${k}</a></li>`).join('');

/** Etkinlik sayfasındaki program bölümü */
function etkinlikProgram(a) {
  const l = programLink(a.id);
  if (!l) return '';
  const satirlar = [];
  for (const [y, L] of Object.entries(l.oo)) {
    satirlar.push([yasAd(y), [...new Set(L.map((x) => x.code))].map((k) => `<li>${escH(veliDili(k, y))} <a href="${ciktiHref(k, y)}">${k}</a><br><span class="muted" style="font-size:.88rem">${L.filter((x) => x.code === k).map((x) => `${x.harf}) ${escH(ooBilesen(k, y, x.harf))}`).join(' ')}</span></li>`).join('')]);
  }
  for (const s of [1, 2, 3, 4]) {
    const li = (k, ek) => `<li>${escH(veliDili(k))} <a href="${ciktiHref(k)}">${k}</a>${ek}</li>`;
    const f = (L) => L.filter((k) => k.startsWith(`MAT.${s}.`));
    const html = f(l.ana).map((k) => li(k, '')).join('') + f(l.destek).map((k) => li(k, ' <span class="muted">(destekler)</span>')).join('')
      + l.kopru.filter((k) => k.sinif === s).map(({ code }) => { const h = getOutcomeByCode(code).grade; return li(code, ` <span class="muted">(${h}. sınıf konusu${h > s ? 'na hazırlık' : 'nun tekrarı'})</span>`); }).join('');
    if (html) satirlar.push([`${s}. sınıf`, html]);
  }
  return `<div class="card mt-4"><h3>🎓 Okuldaki karşılığı</h3>
        ${l.uyarla ? `<p class="mt-2"><strong>Yaşa göre:</strong> ${escH(l.uyarla)}</p>` : ''}
        ${satirlar.map(([ad, html]) => `<details class="mt-2"${satirlar.length < 3 ? ' open' : ''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:800;color:var(--green-d)">${ad} ▾</summary><ul class="prose">${html}</ul></details>`).join('')}
        <p class="muted mt-2" style="font-size:.85rem"><a href="/maarif-modeli">Maarif Modeli programları</a> (MEB, 2026). Bağı ABMATO ekibi kurmuştur; MEB onayı değildir.</p></div>`;
}

/* ── ETKİNLİK DETAY ──────────────────────────────────────────── */
function activityDetail(a, prev, next) {
  const c = CAT[a.category] || { ad: a.category, emoji: '' };
  const chips = [
    `<span class="pill">${c.emoji} ${escH(c.ad)}</span>`,
    ...a.ageGroups.map((g) => `<span class="pill pill--blue">${AGE[g] || g}</span>`),
    `<span class="pill pill--amber">⏱ ${a.dur} dakika</span>`,
    a.difficulty ? `<span class="pill">Zorluk: ${DIFF[a.difficulty] || a.difficulty}</span>` : '',
    a.anxFriendly ? `<span class="pill">🌿 Kaygı dostu</span>` : '',
    a.dysc ? `<span class="pill pill--purple">🧩 Diskalkuli dostu</span>` : '',
  ].filter(Boolean).join(' ');

  const steps = a.steps.map((s) => `<div class="step"><div class="step__n">•</div><div><p>${escH(s)}</p></div></div>`).join('\n');
  const materials = (a.materials || []).map((m) => `<li>${escH(m)}</li>`).join('');
  const tags = (a.tags || []).map((t) => `<span class="tag">#${escH(t)}</span>`).join(' ');
  const at = ACT_TRAJ[a.id];
  const trajSection = at ? `<div class="note mt-3" style="border-color:#ddd6fe;background:#f5f3ff"><span class="ni" aria-hidden="true">🎯</span><div><strong>Öğrenme yörüngesi (gelişimsel):</strong> ${at.traj.map((t) => { const tt = TRAJ_BY_KEY[t.traj]; return tt ? `<a href="/evde-destek/${t.traj}" style="color:#5b21b6;font-weight:600;text-decoration:none">${escH(tt.name)} (${lvlLabel(t.levels)})</a>` : ''; }).filter(Boolean).join(' · ')} — çocuğun düzeyine göre <a href="/evde-destek/${at.primary}" style="color:#5b21b6">evde destek etkinlikleri →</a></div></div>` : '';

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
      ${trajSection}

      <div class="grid grid-2 mt-4" style="align-items:start">
        <div class="card">
          <h3>🧰 Malzemeler</h3>
          ${materials ? `<ul class="prose mt-2">${materials}</ul>` : '<p class="muted mt-2">Özel malzeme gerekmez.</p>'}
          ${a.sesAlt ? `<div class="note note--green mt-3"><span class="ni" aria-hidden="true">♻️</span><div><strong>Her bütçeye uygun:</strong> ${escH(a.sesAlt)}</div></div>` : ''}
        </div>
        <div class="card">
          <h3>🎯 Nasıl yapılır?</h3>
          <div class="steps mt-2">${steps}</div>
        </div>
      </div>

      <div class="note note--amber mt-4"><span class="ni" aria-hidden="true">💡</span><div><strong>Koçluk ipucu:</strong> ${escH(a.tip)}</div></div>

      ${etkinlikProgram(a)}
      ${tags ? `<div class="mt-3 flex wrap gap">${tags}</div>` : ''}

      <div class="hero-cta mt-4">
        <a class="btn btn-accent btn-lg" href="/etkinlikler/${a.id}.pdf" download><span aria-hidden="true">⬇</span> PDF olarak indir</a>
        <a class="btn btn-primary btn-lg" href="/app/">Uygulamada aç →</a>
        <a class="btn btn-ghost btn-lg" href="/etkinlikler">← Tüm etkinlikler</a>
      </div>
      <p class="muted mt-2" style="font-size:.85rem">Yazdırılabilir A4 etkinlik kartı — malzeme, adımlar ve ipucu tek sayfada.</p>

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

const sbProgram = (id) => { const p = programKodlari(SB_PROG[id]), k = [...p.oo, ...p.il]; return k.length ? `<p class="mt-3"><strong>Okuldaki karşılığı:</strong></p><ul class="prose">${kodListesi(k)}</ul>` : ''; };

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
    return `<section class="section" style="padding-block:2rem">
      <div class="container container--narrow">
        <div class="sb-sec" style="border-left:5px solid ${meta.renk}">
          <span class="eyebrow" style="color:${meta.renk}">${meta.emoji} Bölüm</span>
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
        <span class="eyebrow">${SB_MODULLER.length} modül · Somut → Soyut (CRA)</span>
        <h1>Beceri Köprüsü</h1>
        <p class="lead">Öğrenme güçlüğü olan öğrencilerde işlem becerileri için kanıta dayalı kabul edilen öğretim sırası: önce <strong>somut</strong> (elle tutulur), sonra <strong>yarı-somut</strong> (resim), en son <strong>soyut</strong> (sembol). Her modül ev yapımı malzeme alternatifleriyle.</p>
      </div>
    </div>
  </section>
  ${sections}
  <section class="section section--raised">
    <div class="container cta-band"><div class="card">
      <h2>Adımları interaktif takip edin</h2>
      <p class="mt-2">Uygulamada ilerleme kaydı, ön koşul kilidi ve kişisel öneriler de var.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/etkinlikler">Etkinlikler</a></div>
    </div></div>
  </section>`;

  return page({
    title: 'Beceri Köprüsü — 20 Adımlı Matematik Modülü (CRA) | ABMATO',
    desc: 'Diskalkuli dostu, somuttan soyuta (CRA) 20 modüllü matematik destek programı: sayı hissi, beşlik/onluk kart, basamak değeri, sayı olguları. Ev yapımı malzemelerle.',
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
      <div class="talk-meta"><span class="tag">${escH(t.age)} yaş</span><span class="tag">${escH(t.kategori)}</span></div>
      ${t.neden ? `<div class="talk-why">💡 ${escH(t.neden)}</div>` : ''}
    </div>`).join('\n');
    return `<section class="section" style="padding-block:1.8rem">
      <div class="container">
        <div class="sb-sec" style="border-left:5px solid ${ctx.renk || 'var(--green)'}">
          <span class="eyebrow" style="color:${ctx.renk || 'var(--green-d)'}">${ctx.emoji} Bağlam</span>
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
        <span class="eyebrow">${MATH_TALK_EXTENDED.length}+ soru · 6 bağlam</span>
        <h1>Sayı Sohbeti</h1>
        <p class="lead">Matematiği bir “ders” değil, bir sohbet yapın. Mutfakta, yolda, markette — her an bir matematik fırsatı. İşte yaşa ve bağlama göre hazır sorular.</p>
      </div>
      <div class="note note--green reveal" style="max-width:820px"><span class="ni" aria-hidden="true">🧭</span><div><strong>3 adım:</strong> Sor → 3 saniye bekle → genişlet. Cevabı siz vermeyin; çocuk kendi keşfetsin.</div></div>
    </div>
  </section>
  ${sections}
  <section class="section section--raised">
    <div class="container cta-band"><div class="card">
      <h2>Doğru anda doğru soru</h2>
      <p class="mt-2">Uygulama, günün saatine ve bağlama göre size anında sohbet önerir.</p>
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

/* ── İÇERİK MERKEZİ (hub) ────────────────────────────────────── */
function hub() {
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › İçerik</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <span class="eyebrow">Tarayıcıda takip edin</span>
        <h1>İçerik merkezi</h1>
        <p class="lead">Uygulamayı indirmeden, doğrudan web sitesinde: etkinlikler, adım adım beceri modülleri ve günlük sohbet soruları — geniş, sade, okunabilir.</p>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="grid grid-3">
        <a class="card card-hover" href="/maarif-modeli"><div class="card__icon" aria-hidden="true">🎓</div><h3>Maarif Modeli</h3><p>Okulda ne öğreniliyor? Yaş ve sınıfa göre öğrenme çıktıları, aile diliyle ve etkinlikleriyle.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/evde-destek"><div class="card__icon" aria-hidden="true">🏠</div><h3>Evde Destek</h3><p>20 yörünge, ${HOME_TRAJ.meta.levelCount} düzey. Çocuğun düzeyine göre günlük hayat, oyun ve çalışma yaprağı etkinlikleri, adım adım.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/etkinlikler"><div class="card__icon" aria-hidden="true">📚</div><h3>Etkinlik Kütüphanesi</h3><p>${ACTIVITIES.length} etkinlik, 12 kategori. Kategori ve yaşa göre filtreleyin; malzeme + adımlar + ipucu.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/beceri-koprusu"><div class="card__icon" aria-hidden="true">🧱</div><h3>Beceri Köprüsü</h3><p>${SB_MODULLER.length} modül, somuttan soyuta (CRA). Beşlik/onluk kart, basamak değeri, sayı olguları.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/sayi-sohbeti"><div class="card__icon" aria-hidden="true">💬</div><h3>Sayı Sohbeti</h3><p>${MATH_TALK_EXTENDED.length}+ hazır soru, 6 bağlam. Günlük anları matematik sohbetine dönüştürün.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/akademi"><div class="card__icon" aria-hidden="true">🎓</div><h3>Ebeveyn Akademisi</h3><p>${ACADEMY.length} kısa, kanıt temelli ders: kaygı, otonomi, CRA, çalışma belleği.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/hikayeler"><div class="card__icon" aria-hidden="true">🌟</div><h3>Aile Öyküleri</h3><p>${STORIES.length} kurgusal örnek: farklı koşullarda evde matematik.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/diskalkuli"><div class="card__icon" aria-hidden="true">🔍</div><h3>Diskalkuli Rehberi</h3><p>Gözlem maddeleri, evde destek ve RAM süreci.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/ozellikler"><div class="card__icon" aria-hidden="true">🧠</div><h3>Tüm Özellikler</h3><p>Oyunlar, akademi, planlayıcı, öğretmen köprüsü ve daha fazlası.</p><p class="mt-2"><strong>Aç →</strong></p></a>
        <a class="card card-hover" href="/app/"><div class="card__icon" aria-hidden="true">📲</div><h3>Uygulama Olarak</h3><p>Telefona ekleyin: çevrimdışı çalışır, ilerleme takibi ve kişisel öneriler.</p><p class="mt-2"><strong>Uygulamayı Aç →</strong></p></a>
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

/* ── EBEVEYN AKADEMİSİ ───────────────────────────────────────
   Not: Bu içerik App.js içinde inline tanımlı (export edilmemiş);
   buraya birebir kopyalandı. Güncellenirse iki yerde de değişmeli. */
const ACADEMY = [
  { emoji: '💡', title: 'Matematik Neden Önemli?', sub: 'Günlük hayattan örnekler', dur: '8 dk', level: 1,
    text: `Matematik çocuğunuzun dünyayı anlamlandırma biçimidir — sınav notu değil. Mutfak, market ve park, sayıların ne işe yaradığını gösteren doğal ortamlardır. Evdeki matematik deneyimi ile çocuğun matematik başarısı arasında küçük ama olumlu bir ilişki vardır (Daucourt ve ark., 2021). Ebeveynin rolü öğretmek değil, merak ortamı oluşturmaktır. "Kaç tane?" ve ardından "Nasıl buldun?" diye sormak iyi bir başlangıçtır.` },
  { emoji: '❤️', title: 'Kaygıyı Tanıyın', sub: 'Sizden çocuğunuza ne geçer?', dur: '10 dk', level: 1,
    text: `Matematikten çekinmeniz, çocuğunuza zarar vereceğiniz anlamına gelmez. Bir çalışmada kaygılı ebeveynin sık ödev yardımı, çocuğun daha az öğrenmesiyle ilişkili bulundu (Maloney ve ark., 2015); daha büyük ve yeni bir çalışmada bu örüntü yinelenmedi (Poisall ve ark., 2026). Sizin değiştirebileceğiniz şey yardımın biçimidir: işi çocuğun elinden almadan, gerginleşince ara vererek yardım edin. Kendi kaygınızı çocuğunuza değil, bir not defterine söyleyin. "Ben de bazen matematikten çekiniyordum — ama birlikte bakalım" cümlesi, kaygıyı normalleştirir ve birlikteliği güçlendirir.` },
  { emoji: '🌱', title: 'Otonomi Destekleyici Olmak', sub: 'Baskı değil, keşif ortamı', dur: '12 dk', level: 2,
    text: `Özerklik destekleyici ebeveyn, cevabı değil soruyu sunar. "Kaç tane?" yerine "Nasıl buldun?" sorusu, çocuğun düşünme sürecini görünür kılar. Ebeveynin özerklik desteği ile çocuğun okul başarısı arasında küçük ama olumlu bir ilişki vardır (Vasquez ve ark., 2016). Deneyin: Bu hafta doğru yanıtta da yanlış yanıtta da aynı soruyu sorun — "Nasıl buldun?" Sonra bekleyin ve çocuğun anlatmasına izin verin.` },
  { emoji: '🏠', title: 'Ev Ortamı Nasıl Düzenlenmeli?', sub: 'Matematik köşesi oluşturun', dur: '8 dk', level: 2,
    text: `Ailenin evde çocukla yaptığı öğrenme etkinlikleri, çocuğun okuldaki başarısıyla ilişkilidir (Melhuish ve ark., 2008). Pahalı materyallere gerek yok. Sayıları günlük hayatın içinde konuşmak için ders vermeniz gerekmez. Üç somut adım: (1) Sofrada takvimden gün sayın, (2) Markette fiyatları karşılaştırın, (3) Yatarken "bugün kaç tane... gördün?" diye sorun. Üçü de birkaç dakika sürer ve her hafta yinelenebilir.` },
  { emoji: '🧘', title: 'Kaygıyı Yönetin: Nefes Tekniği', sub: 'Matematik yaparken sakin kalmak', dur: '6 dk', level: 1,
    text: `Çocuğunuzla matematik yaparken gerginleştiğinizde: Derin nefes alın (4 saniye), tutun (4 saniye), verin (6 saniye). Bu tekniği çocuğunuza da öğretin. Gerginken devam etmek zorunda değilsiniz: ara verin, sonra dönün.` },
  { emoji: '📱', title: 'Teknolojiyi Akıllıca Kullanın', sub: 'Uygulamalar ve sınırlılıkları', dur: '10 dk', level: 2,
    text: `Dijital matematik oyunları destekleyici olabilir ancak ebeveyn etkileşiminin yerini tutamaz. İyi bir sıra: önce somut deneyim, sonra sizin sorularınız, isterseniz en son dijital araç. Uygulama seçerken reklam, satın alma ve süre baskısı olmamasına bakın. Ekran başında çocuğun yanında olun ve ne yaptığını sorun.` },
  { emoji: '🤝', title: 'Öğretmenle İş Birliği', sub: 'Köprü nasıl kurulur?', dur: '8 dk', level: 2,
    text: `Okulların evde matematiği destekleyen uygulamaları, öğrencilerin matematik yeterliğiyle ilişkili bulunmuştur (Sheldon ve Epstein, 2005). Üç somut adım: (1) Dönem başında öğretmene sorun: hangi konular zor, evde nasıl destekleyebilirim? (2) Haftalık kısa not ile iletişimi sürdürün. (3) Çocuğun başarısını değil çabasını paylaşın.` },
  { emoji: '🧭', title: 'Uzamsal Düşünme Neden Önemli?', sub: 'Şekil, konum ve zihinde döndürme', dur: '10 dk', level: 2,
    text: `5 yaşındaki bir çocuğun zihinsel döndürme becerisi, 6 yaşındaki sayı doğrusu başarısını öngörüyor (Gunderson et al., 2012). Blok oyunu, tangram, harita çizimi — bunların hepsi uzamsal düşünceyi besler. Uzamsal eğitimin matematik performansına katkısı küçük ama anlamlıdır (Hawes ve ark., 2022).` },
  { emoji: '♻️', title: 'Her Bütçeye Uygun Matematik', sub: 'Fırsat eşitliği ve ev ortamı', dur: '7 dk', level: 1,
    text: `Pahalı materyale gerek yok: kuru bakliyat, gazete, yumurta kartonları, kapak ve düğmeler sayma, sınıflama, örüntü ve ölçme için yeterli. Malzemeden önce sizin ilginiz gelir: kısa ve sakin bir soru-cevap iyi bir başlangıçtır.` },
  { emoji: '🎯', title: 'Erken Tanılama ve RAM Süreci', sub: 'Ne zaman uzman desteği?', dur: '10 dk', level: 2,
    text: `Diskalkulisi olan çocuklar ilkokuldan itibaren yaşıtlarının gerisinde kalabilir ve fark zamanla artabilir (Mutlu & Olkun, 2019). Bu yüzden destek beklemeden başlamalıdır. Süreç dört aşamada: (1) FARKINA VARMA — ebeveyn/öğretmen akranlara göre belirgin gerilik gözler. (2) İLK YÖNLENDİRME — sınıf öğretmeniyle konuşun, çocuğun günlük performansını kayıt altına aldırın. (3) RAM BAŞVURUSU — okulun yönlendirmesiyle ya da doğrudan veli olarak Rehberlik ve Araştırma Merkezi’ne (RAM) başvurabilirsiniz. Değerlendirme ücretsizdir. Randevu yolu, istenen belgeler ve süre değişebildiği için güncel bilgiyi bağlı olduğunuz RAM’den alın. (4) DESTEK PLANI — RAM kararına göre okulda destek eğitim odası ve bireyselleştirilmiş eğitim programı (BEP) planlanabilir. RAM eğitsel değerlendirme yapar; tıbbi tanıyı hekim koyar. Değerlendirme sayesinde çocuk ve aile yaşanan güçlüğü adlandırabilir, öğretmen desteği buna göre planlar. Kaynak: Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı.` },
  { emoji: '🧱', title: 'Somut → Soyut: CRA Yaklaşımı', sub: 'Nesneden resme, resimden sembole', dur: '12 dk', level: 2,
    text: `Somut → Yarı-Somut → Soyut (CRA) sırası, öğrenme güçlüğü olan öğrencilerde işlem becerileri için kanıta dayalı bir uygulama kabul edilir (Bouck ve ark., 2018). Üç aşamada öğretim:\n\n1) SOMUT: Yeni bir kavramı her zaman gerçek nesnelerle başlatın — fasulye, mercimek, lego, kapak, parmak. Örnek: "5+3" için 5 fasulye + 3 fasulye birleştirip sayalım.\n\n2) YARI-SOMUT: Aynı kavram resimlerle modellenir. "5+3" için kağıda 5 daire + 3 daire çizin, birleştirip sayın. Çocuk hem nesneyi görsel olarak hatırlar hem soyuta köprü kurar.\n\n3) SOYUT: Yalnızca sembollerle çalışın: "5 + 3 = 8". Çocuk bu noktaya rahat hissetmeden geçmesin.\n\nÖnemli: Soyuta geçerken bir önceki aşamayı yanında bulundurun — fasulye ve çizimle birlikte semboller. Böylece çocuk takıldığında nesneye ya da çizime dönebilir. Kaynak: Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı; Bruner, 1966.` },
  { emoji: '🧠', title: 'Çalışma Belleği Desteği', sub: 'Zihinde tutma güçlüğü ve evde destek', dur: '10 dk', level: 2,
    text: `Çalışma belleği, beynin "anlık not defteri"dir — bir bilgiyi (örn. 27) zihinde tutarken aynı anda başka bir şey yapma yeteneği (üzerine 8 ekleme). Araştırmalar diskalkulik çocuklarda bu belleğin akranlarından zayıf olduğunu gösteriyor (Geary ve ark., 2012). Bu yüzden çocuk basit gibi görünen işlemleri bile yapmakta zorlanır — sayıyı hatırlayamaz, ortada unutur.\n\nNe yapabilirsiniz?\n\n• İŞLEMİ GÖRSELLEŞTİRİN: "27 + 8" için 27'yi kağıda yazın, çocuk üzerine eklesin — bellek yükü dışarı çıkar.\n\n• PARÇALA: Tek bir uzun işlem yerine küçük parçalara bölün: "Önce 27 + 3 = 30, sonra +5 = 35".\n\n• PARMAKLA SAYMAYI DESTEKLEYİN: Diskalkulili çocuklar için parmak bir tercih değil, çalışma belleğinin yedeği. Engellemeyin.\n\n• TEKRARLAYIN: Aynı tür problemi 4-5 farklı bağlamda yapın (mutfak, market, oyun). Tekrar, öğrenileni pekiştirir.\n\n• ZAMAN BASKISI YAPMAYIN: Süre baskısı çalışma belleğini daha da daraltır. "Düşünmen için zamanın var" deyin.\n\nKaynak: Baddeley (2003), Geary ve ark. (2012); Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı.` },
];

const STORIES = [
  { emoji: '👩‍🍳', family: 'Erzurum — 2 çocuk', age: '36-48 ay', label: 'Sabırlı Başlangıç',
    story: 'Mutfakta pirinç tanelerini sayarken başladık. İlk hafta 5e kadar sayabiliyordu. Üç ay sonra 30a kadar kolayca sayıyor, beni sınıflandırma hakkında sorularla bunaltıyor.',
    lesson: 'Küçük, tekrarlayan anlar büyük farklılık yaratır.', tag: 'Sayma ve Günlük Hayat' },
  { emoji: '👨‍🔧', family: 'Ankara — 1 çocuk', age: '2. Sınıf', label: 'Market Keşfi',
    story: 'Fişleri birlikte kontrol etmeye başladık. Bir gün marketten 3 TL hata buldu. O günden beri aile muhasebecimiz oldu. Artık fişi o istiyor.',
    lesson: 'Gerçek bağlam içsel motivasyonu besler.', tag: 'Market Matematiği' },
  { emoji: '👩‍🎓', family: 'İzmir — 3 çocuk', age: '48-60 ay', label: 'Farklı Hızlar',
    story: 'Üç çocuğum var, üçü de farklı hızda öğreniyor. Ölçme etkinliklerinde herkes aynı masada farklı şeyler keşfetti. En küçüğü kardeşini izleyerek öğrendi.',
    lesson: 'Karma yaş etkinlikleri herkese kazandırır.', tag: 'Ölçme ve Aile' },
  { emoji: '👨‍👩‍👧', family: 'Konya — Düşük bütçe', age: '1. Sınıf', label: 'Malzeme Değil, Dikkat',
    story: 'Tahta oyuncaklar yoktu. Kuru fasulyeyle saydık, gazete kesimleriyle şekil yaptık. Yan yana oturmak yetti.',
    lesson: 'Pahalı araca gerek yok — merak her evde var.', tag: 'Her Bütçeye Uygun' },
  { emoji: '👩‍💼', family: 'İstanbul — Çalışan ebeveyn', age: '3. Sınıf', label: '5 Dakika Yeter',
    story: 'Sabah 5 dakikam vardı. Takvime baktık, haftaya kaç gün kaldı. Akşam 5 dakika: fişi kontrol ettik. Bir dönem sonra soruları o sormaya başladı.',
    lesson: 'Rutinin süresi değil, kalitesi belirler.', tag: 'Zaman Yönetimi' },
  { emoji: '👴', family: 'Trabzon — Büyükbaba', age: 'Okul öncesi', label: 'Kuşaklar Arası',
    story: 'Torunumla bahçede sebze yetiştirdik. Büyüme günlüğü tuttuk, her gün cetvel koyduk. Ben matematik bilmiyorum ama sayıları ve ölçmeyi öğrettim. İkimiz de öğrendik.',
    lesson: 'Matematiği bilmek zorunda değilsiniz — merak etmeniz yeterli.', tag: 'Doğa ve Nesil' },
  { emoji: '👩‍👦', family: 'Diyarbakır — 2 çocuk', age: '1. ve 3. Sınıf', label: 'Dil Köprüsü',
    story: 'Evde Kürtçe konuşuyoruz, okulda Türkçe matematik öğreniyorlar. Sayıları her iki dilde birlikte saydık. Mutfakta ölçerken iki dilli konuştuk. Matematik dili ne olursa olsun aynı — bu bizi çok rahatlattı.',
    lesson: 'Matematik evrensel bir dil — anadil ne olursa desteklemek mümkün.', tag: 'Çok Dilli Aile' },
  { emoji: '👨‍👩‍👦‍👦', family: 'Van — 4 çocuk', age: 'Okul öncesi ve 2. Sınıf', label: 'Kış Matematiği',
    story: "Van'ın kışı uzun, çok dışarı çıkamıyoruz. Pencereden kar tanelerini saydık, sobanın odunlarını grupladık, yemek tariflerini ölçeklendirdik. Ev zaten bir matematik laboratuvarıymış.",
    lesson: 'Her koşulda, her evde matematik var — görmek yeterli.', tag: 'Ev Ortamı' },
];

const para = (text) => escH(text).split(/\n\n+/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

/* ── EBEVEYN AKADEMİSİ sayfası ───────────────────────────────── */
function academy() {
  const LV = { 1: 'Başlangıç', 2: 'Orta · İleri', 3: 'İleri' };
  const byLevel = { 1: [], 2: [], 3: [] };
  for (const l of ACADEMY) (byLevel[l.level] || (byLevel[l.level] = [])).push(l);

  const sections = [1, 2, 3].map((lvl) => {
    const items = byLevel[lvl] || [];
    if (!items.length) return '';
    const cards = items.map((l) => `<details class="acc">
      <summary><span>${l.emoji} ${escH(l.title)} <span class="muted" style="font-weight:600">· ${escH(l.sub)}</span></span></summary>
      <div class="acc-body">
        <div class="flex wrap gap" style="margin-bottom:.7rem"><span class="pill pill--amber">⏱ ${escH(l.dur)}</span><span class="pill">Seviye ${l.level}</span></div>
        <div class="prose">${para(l.text)}</div>
      </div>
    </details>`).join('\n');
    return `<section class="section" style="padding-block:1.6rem"><div class="container container--narrow">
      <div class="sb-sec" style="border-left:5px solid var(--green)"><span class="eyebrow">${LV[lvl]}</span><h2>${lvl === 1 ? 'Temeller' : lvl === 2 ? 'Derinleşme' : 'Uzmanlaşma'}</h2></div>
      <div class="mt-3">${cards}</div></div></section>`;
  }).join('\n');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Ebeveyn Akademisi</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <span class="eyebrow">${ACADEMY.length} mikro-ders · 5–12 dakika</span>
        <h1>Ebeveyn Akademisi</h1>
        <p class="lead">Çocuğunuza matematiği sevdiren ebeveyn olmanın kısa, kanıt temelli rehberleri: kaygıyı tanımak, özerklik desteklemek, somuttan soyuta öğretmek ve daha fazlası.</p>
      </div>
    </div>
  </section>
  ${sections}
  <section class="section">
    <div class="container container--narrow">
      <div class="section-head"><span class="eyebrow">Ayrıca</span><h2>İlgili bölümler</h2></div>
      <div class="grid grid-3">
        <a class="card card-hover" href="/diskalkuli"><div class="card__icon" aria-hidden="true">🔍</div><h3>Diskalkuli Rehberi</h3><p>Kırmızı bayraklar ve RAM süreci.</p></a>
        <a class="card card-hover" href="/sayi-sohbeti"><div class="card__icon" aria-hidden="true">💬</div><h3>Sayı Sohbeti</h3><p>Günlük hayatta hazır sorular.</p></a>
        <a class="card card-hover" href="/hikayeler"><div class="card__icon" aria-hidden="true">🌟</div><h3>Aile Öyküleri</h3><p>Farklı koşullardan kurgusal örnekler.</p></a>
      </div>
    </div>
  </section>
  <section class="section section--raised">
    <div class="container cta-band"><div class="card">
      <h2>Uygulamada ilerlemeyi kaydedin</h2>
      <p class="mt-2">Tamamladığınız dersleri işaretleyin, kişisel öneriler alın.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/ebeveyn">Pratik rehber</a></div>
    </div></div>
  </section>`;

  return page({
    title: 'Ebeveyn Akademisi — Evde Matematik Mikro-Dersleri | ABMATO',
    desc: 'Matematik kaygısı, otonomi desteği, CRA yaklaşımı, çalışma belleği ve RAM süreci üzerine kısa, kanıt temelli ebeveyn dersleri. Tamamen ücretsiz.',
    canonical: SITE + '/akademi',
    body,
  });
}

/* ── BAŞARI HİKAYELERİ sayfası ───────────────────────────────── */
function storiesPage() {
  const cards = STORIES.map((s) => `<article class="card reveal">
    <div class="story__loc">${s.emoji} ${escH(s.family)} · ${escH(s.age)}</div>
    <h3 style="margin:.35rem 0 .55rem">${escH(s.label)}</h3>
    <p style="font-style:italic;color:var(--ink-2);line-height:1.6">“${escH(s.story)}”</p>
    <div class="note note--green mt-2" style="padding:.7rem .9rem"><span class="ni" aria-hidden="true">💡</span><div><strong>Çıkarım:</strong> ${escH(s.lesson)}</div></div>
    <div class="mt-2"><span class="tag">${escH(s.tag)}</span></div>
  </article>`).join('\n');

  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Aile Öyküleri</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:820px">
        <span class="eyebrow">${STORIES.length} kurgusal örnek</span>
        <h1>Aile öyküleri</h1>
        <p class="lead">Farklı bütçe, dil ve zaman koşullarındaki aileler matematiği günlük hayata nasıl katabilir? Bu kısa öyküler fikir vermek için yazıldı.</p>
      </div>
      <div class="note note--amber reveal" style="max-width:820px"><span class="ni" aria-hidden="true">📌</span><div>Bu öyküler <strong>kurgusaldır</strong>; gerçek kişileri anlatmaz. Alan çalışmalarından (Muir 2012; Skwarchuk 2009; Knapp ve ark. 2017) esinlenmiştir.</div></div>
    </div>
  </section>
  <section class="section">
    <div class="container"><div class="grid grid-3">${cards}</div></div>
  </section>
  <section class="section section--green">
    <div class="container container--narrow text-center">
      <h2>Sıradaki hikaye sizinki olsun</h2>
      <p class="lead" style="margin-inline:auto">Bugün 5 dakika ayırın ve size uyan bir etkinlikle başlayın.</p>
      <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/etkinlikler">İlk etkinliği seçin →</a><a class="btn btn-outline-dark btn-lg" href="/app/">Uygulamayı Aç</a></div>
    </div>
  </section>`;

  return page({
    title: 'Aile Öyküleri — Kurgusal Örnekler | ABMATO',
    desc: "Farklı bütçe, dil ve zaman koşullarında evde matematik için 8 kurgusal aile öyküsü.",
    canonical: SITE + '/hikayeler',
    body,
  });
}

/* ── EVDE DESTEK: yörünge/kazanım-bağlı ev etkinlikleri (ADIM Adım 6 kaynağı) ── */
const HT_STRAND = {
  sayi:     { ad: 'Sayı',             emoji: '🔢' },
  islemler: { ad: 'İşlemler',         emoji: '➕' },
  cebir:    { ad: 'Cebir & Örüntü',   emoji: '🔄' },
  geometri: { ad: 'Geometri',         emoji: '🔺' },
  uzamsal:  { ad: 'Uzamsal Düşünme',  emoji: '🧩' },
  olcme:    { ad: 'Ölçme',            emoji: '📏' },
  veri:     { ad: 'Veri',             emoji: '📊' },
};
const HT_CAT = {
  gunluk: { ad: 'Günlük hayatta',       emoji: '🏠', pill: 'pill--amber' },
  oyun:   { ad: 'Oyunla',               emoji: '🎲', pill: 'pill--blue' },
  yaprak: { ad: 'Çalışma yaprağıyla',   emoji: '📝', pill: '' },
};

function htActBlock(cat, a) {
  if (!a) return '';
  const c = HT_CAT[cat];
  const steps = (a.adim || []).map((s, i) => `<div class="step"><div class="step__n">${i + 1}</div><div><p>${escH(s)}</p></div></div>`).join('');
  return `<div class="ht-act" style="margin:.9rem 0;padding-top:.6rem;border-top:1px dashed var(--line,#e5e7eb)">
        <div class="flex wrap gap" style="margin-bottom:.35rem"><span class="pill ${c.pill}">${c.emoji} ${c.ad}</span><strong>${escH(a.t || '')}</strong></div>
        ${steps ? `<div class="steps mt-1">${steps}</div>` : ''}
        ${a.soyle ? `<div class="note note--green mt-1"><span class="ni" aria-hidden="true">🗣️</span><div><strong>Şunu söyleyin:</strong> ${escH(a.soyle)}</div></div>` : ''}
        ${a.isaret ? `<p class="mt-1"><strong>✓ Başarı işareti:</strong> ${escH(a.isaret)}</p>` : ''}
      </div>`;
}

function evdeDestekTrajectory(key) {
  const t = HOME_TRAJ.trajectories[key];
  const st = HT_STRAND[t.strand] || { ad: t.strand, emoji: '🎯' };
  const accs = t.levels.map((l) => `<details class="acc">
        <summary><span><span class="muted" style="font-weight:600">Düzey ${l.order}</span> · ${escH(l.kazanim)}</span></summary>
        <div class="acc-body">${['gunluk', 'oyun', 'yaprak'].map((c) => htActBlock(c, l[c])).join('')}</div>
      </details>`).join('\n');
  const acts = activitiesForTraj(key);
  const pk = programKodlari(TRAJ_PROG[key]);
  const progSection = `<section class="section" style="padding-block:1rem"><div class="container container--narrow">
      <h2>Okuldaki karşılığı</h2>
      <p class="muted mt-2">Yörünge çocuğun gelişim basamağını, program o yaşta ya da sınıfta beklenen öğrenmeyi anlatır. Aşağıdakiler aynı konunun <a href="/maarif-modeli">Maarif Modeli</a> programlarındaki yeridir.</p>
      <ul class="prose mt-2">${kodListesi([...pk.oo, ...pk.il])}</ul>
    </div></section>`;
  const actSection = acts.length ? `<section class="section" style="padding-block:1rem"><div class="container container--narrow">
      <div class="sb-sec" style="border-left:5px solid #7c3aed"><span class="eyebrow" style="color:#7c3aed">🧰 ABMATO etkinlikleri</span><h2>Bu yörünge için hazır etkinlikler</h2></div>
      <p class="muted mt-2">Aşağıdaki ABMATO etkinlikleri bu yörüngeyi destekler — malzeme, adımlar ve indirilebilir PDF ile.</p>
      <div class="grid grid-2 mt-3">${acts.map((a) => { const tt = ACT_TRAJ[a.id].traj.find((x) => x.traj === key) || {}; return `<a class="card ht-card" href="/etkinlikler/${a.id}" style="display:block;text-decoration:none"><div class="flex wrap gap" style="margin-bottom:.3rem">${ACT_TRAJ[a.id].primary === key ? '<span class="pill pill--purple">Birincil</span>' : ''}<span class="pill pill--amber">${lvlLabel(tt.levels || [])}</span><span class="pill">⏱ ${a.dur} dk</span></div><h3 style="margin:.2rem 0">${a.emoji} ${escH(a.title)}</h3><p class="muted" style="margin:0">${escH(a.desc)}</p></a>`; }).join('')}</div>
    </div></section>` : '';
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container container--narrow">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › <a href="/evde-destek">Evde Destek</a> › ${escH(t.name)}</nav>
      <div class="section-head" style="margin:1rem 0 0">
        <span class="eyebrow">${st.emoji} ${escH(st.ad)} · ${t.code} · ${t.levels.length} düzey</span>
        <h1>${escH(t.name)} — Evde Destek</h1>
        <p class="lead">Bu öğrenme yörüngesinin her düzeyi için eve özel, adım adım etkinlikler: <strong>günlük hayatta</strong>, <strong>oyunla</strong> ve <strong>çalışma yaprağıyla</strong>. Her etkinlik o düzeye bağlıdır.</p>
      </div>
      <div class="note note--green" style="max-width:820px"><span class="ni" aria-hidden="true">🧭</span><div><strong>Nasıl kullanılır:</strong> Çocuğunuzun bulunduğu düzeyi açın; ne yapacağınız (adımlar), ne söyleyeceğiniz ve başarıyı nasıl anlayacağınız orada. Kaygısız, kısa ve olumlu tutun.</div></div>
    </div>
  </section>
  <section class="section" style="padding-block:1.6rem"><div class="container container--narrow"><div class="mt-2">${accs}</div></div></section>
  ${actSection}
  ${progSection}
  <section class="section section--raised"><div class="container cta-band"><div class="card">
    <h2>Çocuğun düzeyini bilmiyor musunuz?</h2>
    <p class="mt-2">ADIM / Numap değerlendirmesi çocuğun tam düzeyini belirler; bu etkinlikler oraya göre önerilir.</p>
    <div class="hero-cta jcc mt-3"><a class="btn btn-ondark btn-lg" href="/app/">Uygulamayı Aç →</a><a class="btn btn-outline-dark btn-lg" href="/evde-destek">Tüm yörüngeler</a></div>
  </div></div></section>`;
  return page({
    title: `${t.name} — Evde Destek Etkinlikleri | ABMATO`,
    desc: `${t.name} öğrenme yörüngesinin ${t.levels.length} düzeyi için eve özel matematik etkinlikleri: günlük hayat, oyun ve çalışma yaprağı. Adım adım veli yönergeleriyle.`,
    canonical: SITE + '/evde-destek/' + key,
    body,
  });
}

function evdeDestek() {
  const byStrand = {};
  for (const key of Object.keys(HOME_TRAJ.trajectories)) {
    const t = HOME_TRAJ.trajectories[key];
    (byStrand[t.strand] = byStrand[t.strand] || []).push([key, t]);
  }
  const sections = Object.entries(HT_STRAND).map(([sk, sm]) => {
    const items = byStrand[sk];
    if (!items || !items.length) return '';
    const cards = items.map(([key, t]) => `<a class="card ht-card" href="/evde-destek/${key}" style="display:block;text-decoration:none">
        <div class="flex wrap gap" style="margin-bottom:.3rem"><span class="pill">${t.code}</span><span class="pill pill--amber">${t.levels.length} düzey</span></div>
        <h3 style="margin:.2rem 0">${escH(t.name)}</h3>
        <p class="muted" style="margin:0">Günlük · Oyun · Yaprak — her düzey için adım adım ev etkinlikleri →</p>
      </a>`).join('\n');
    return `<section class="section" style="padding-block:1.4rem"><div class="container">
      <div class="sb-sec" style="border-left:5px solid var(--green)"><span class="eyebrow">${sm.emoji} Şerit</span><h2>${escH(sm.ad)}</h2></div>
      <div class="grid grid-3 mt-3">${cards}</div>
    </div></section>`;
  }).join('\n');
  const body = `
  <section class="section section--tint" style="padding-block:clamp(2.2rem,5vw,3.2rem)">
    <div class="container">
      <nav class="crumb" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/icerik">İçerik</a> › Evde Destek</nav>
      <div class="section-head" style="margin:1rem 0 0;max-width:860px">
        <span class="eyebrow">20 öğrenme yörüngesi · ${HOME_TRAJ.meta.levelCount} düzey · Clements & Sarama</span>
        <h1>Evde Destek — Yörüngeye Göre Etkinlikler</h1>
        <p class="lead">Çocuğun gelişim yörüngesindeki her düzey için eve özel etkinlikler: <strong>günlük hayatta</strong>, <strong>oyunla</strong>, <strong>çalışma yaprağıyla</strong>. Hepsi adım adım veli yönergesi, ne söyleneceği ve başarı işaretiyle. ADIM bireysel öğretim planının Adım 6'sı da bu içerikten beslenir.</p>
      </div>
    </div>
  </section>
  ${sections}`;
  return page({
    title: 'Evde Destek — 20 Yörünge, 223 Düzey için Ev Etkinlikleri | ABMATO',
    desc: 'Clements & Sarama öğrenme yörüngelerinin 223 düzeyi için eve özel matematik etkinlikleri: günlük hayat, oyun, çalışma yaprağı. Adım adım veli yönergeleriyle.',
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

  await mkdir(join(DIST, 'etkinlikler'), { recursive: true });
  for (let i = 0; i < ACTIVITIES.length; i++) {
    const a = ACTIVITIES[i];
    await write(`etkinlikler/${a.id}.html`, activityDetail(a, ACTIVITIES[i - 1], ACTIVITIES[i + 1]));
    routes.push(`/etkinlikler/${a.id}`);
  }

  // Evde Destek — yörünge/kazanım-bağlı ev etkinlikleri (hub + 20 yörünge sayfası)
  await write('evde-destek.html', evdeDestek());
  routes.push('/evde-destek');
  await mkdir(join(DIST, 'evde-destek'), { recursive: true });
  for (const key of Object.keys(HOME_TRAJ.trajectories)) {
    await write(`evde-destek/${key}.html`, evdeDestekTrajectory(key));
    routes.push(`/evde-destek/${key}`);
  }
  // Yayımlanan veri (ADIM Adım 6 + diğer uygulamalar buradan çeker; CORS açık)
  await mkdir(join(DIST, 'data'), { recursive: true });
  const enriched = JSON.parse(JSON.stringify(HOME_TRAJ));
  for (const key in enriched.trajectories) {
    enriched.trajectories[key].activities = activitiesForTraj(key).map((a) => ({
      id: a.id, title: a.title, emoji: a.emoji, dur: a.dur, ageGroups: a.ageGroups,
      primary: ACT_TRAJ[a.id].primary === key,
      levels: (ACT_TRAJ[a.id].traj.find((t) => t.traj === key) || {}).levels,
      url: SITE + '/etkinlikler/' + a.id, pdf: SITE + '/etkinlikler/' + a.id + '.pdf',
    }));
  }
  await write('data/home-by-trajectory.json', JSON.stringify(enriched));

  return routes;
}
