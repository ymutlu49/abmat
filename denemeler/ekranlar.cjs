/* Sade ekran denemesinin ekran listesi: [ad, kayıt, komut]. kayıt: 'var' yeni aile · 'dolu' oynamış aile · 'yok' kurulumsuz */
const ANA = [
  ['Bugün', 'dashboard'], ['Oyna', 'games'], ['Etkinlikler', 'activities'], ['Akademi', 'learn'], ['Gelişim', 'progress'],
  ['Harita', 'yol'], ['Okul oyunları', 'oyun'], ['Okulda ne öğreniliyor', 'tymm'], ['Takıldığınızda', '=App._rehberAc()'], ['Nasıl anlatayım', "=App._rehberAc('okul')"], ['Sık yanlışlar', "=App._rehberAc('yanlis')"],
  ['Konu ara', '=App._araAc()'], ['Ara: kesir', "=App._araAc('kesir')"], ['Ara: 52 − 27', "=App._araAc('52 − 27')"], ['Ara: 52 − 27 = 35', "=App._araAc('52 − 27 = 35')"], ['Basamak konuları', '=App._basamakAc()'], ['Basamak sorusu', "=App._basamakAc('count')"],
  ['Derine inme', '=App._derinAc()'], ['1. sınıfa başlarken', 'birinci'], ['Şu an', "=App._anAc('sofra')"], ['Akşam', 'aksam'], ['Yaz planı', "=App._tatilAc('yaz')"], ['Yarıyıl planı', "=App._tatilAc('yariyil')"],
  ['Masa', '=App._masaAc()'], ['Sayı Yolu', 'sayiyolu'], ['Hikâye problemleri', 'problem'], ['Sayı doğrusu', '=App._sdAc()'], ['Kitaplar', 'books'], ['Sayı sohbeti', 'mtext'], ['Beceri Köprüsü', 'skill'], ['Diskalkuli', 'dyscalculia'],
  ['Hesap yolları', 'strategies'], ['Yer sayı doğrusu', 'embodied'], ['Uzamsal', 'spatial'], ['Nefes', 'breathing'], ['Öğretmen', 'teacher'], ['Haftalık plan', 'planner'], ['Profil', 'profile'], ['Görünüm', 'a11y'], ['Aile öyküleri', 'stories'], ['Bildirimler', 'notifications'],
  ['Hakkında', 'about'], ['Hangisi büyük', 'magnitude'], ['Bir bakışta', 'struct-sub'], ['Hafıza blokları', 'corsi'], ['İşlem kartları', 'fact'], ['Çocuk modu', 'kids'], ['OkuSay öyküleri', 'okusay'], ['Destek alanı', 'subtype'], ['Yinelenen yanlışlar', 'errreport'],
  ['Etkinlik penceresi', '=App._openActivity(App._repo.byAgeGroup(App._getChild().ageGroup)[0].id)'], ['Konu kartı', "=App._yolKonu('MAT.2.1.4')"], ['Okuma', "=App._openLearn(App._learnModules.find((m) => !m.isSpecial).id)"], ['Oyun sorusu', "=App._okulOyunu('MAT.2.2.1')"],
  ['Açılış', '#splash'], ['Kurulum', '#=App.beginFree()'],
];
const bitir = (ok) => `(() => { const o = App._oyun; o.i = o.L.length - 1; o.bitti = true; o.sonuc = o.L.map((x) => ({ harf:x.harf, ilk:${ok}, ok:${ok} })); App._oy('ileri'); })()`;
/* Açılan bölümler, pencereler, sonuç ekranları */
const IC = [
  ['Bugün, oynamış aile', 1, "App.show('dashboard')"], ['Gelişim, oynamış aile', 1, "App.show('progress')"], ['Profil, oynamış aile', 1, "App.show('profile')"],
  ['Basamak sonucu', 0, "App._basamakAc('add');setTimeout(()=>App._basamakSec(5),250)"], ['Oyun sonu, hepsi doğru', 0, "App._okulOyunu('MAT.2.2.1');" + bitir(true)], ['Oyun sonu, zor', 0, "App._okulOyunu('MAT.2.2.2');" + bitir(false)],
  ['Beş soru sonu', 0, "App._yanlisAc('bozma');" + bitir(true)], ['Hikâye sonu', 0, "App.show('problem');App._problemAc('azal');" + bitir(true)], ['Etkinlik, düzey açık', 0, "App._openActivity('a05');setTimeout(()=>App._etkEk('duzey'),200)"],
  ['Açıklama penceresi', 0, "App.show('dashboard');App._bilgiAc('dashboard')"], ['Sevmiyorum diyor', 0, "App._rehberAc('sevmiyor')"], ['Ödevde takıldı', 0, "App._rehberAc('odev')"], ['Çarpım tablosu', 0, "App._rehberAc('tablo')"], ['Problemi anlamıyor', 0, "App._rehberAc('problem')"],
  ['Hesap yolu', 0, "App.show('strategies');setTimeout(()=>App._strategyOpen('make10'),150)"], ['Beceri adımı', 0, "App.show('skill');setTimeout(()=>document.querySelectorAll('#view-skill .sb-card')[1].click(),300)"], ['Masa: bloklar', 0, "App._masaKisa('bloklar:0,5,2')"],
  ['Hatırlatma', 0, 'App._takvimAc()'], ['Matematikle aranız', 0, 'App._openAnxAssessment()'], ['Konu kartı: problem', 0, "App._yolKonu('MAT.2.2.1')"],
  ['Plan: gün seç', 1, "App.show('planner');App._planDayClick(0)"], ['Plan, dolu', 1, "App.show('planner');App.autoplan()"], ['Çocuk ekle', 0, 'App._addChildPrompt()'], ['Gözlem listesi', 0, 'App._openDiskalkuliScreener()'], ['iPhone’a kurma', 0, 'App._showIosInstallModal()'],
  ['Yedeği geri yükle', 0, 'App._promptImportData()'], ['Kayıtları silme', 0, 'App._confirmReset()'], ['Kâğıt oyunları', 0, 'App._kagitListe()'], ['Kâğıt oyunu', 0, "App._kagitAc('onluga-cevir')"], ['Sayı Yolu kâğıtta', 0, "App.show('sayiyolu');App._syKagit()"],
];
module.exports = [...ANA.map(([ad, v]) => [ad, v[0] === '#' ? 'yok' : 'var', v === '#splash' ? '0' : v.startsWith('#=') ? v.slice(2) : v[0] === '=' ? v.slice(1) : `App.show('${v}')`]), ...IC.map(([ad, d, is]) => [ad, d ? 'dolu' : 'var', is])];
