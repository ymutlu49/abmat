/* ABMATO — TakvimService
   Ailenin seçtiği günleri telefonun kendi takvimine yazar. Uygulama kapalıyken de hatırlatır;
   hesap, izin ve sunucu gerekmez. Takvim kaydına çocuk ya da ebeveyn adı yazılmaz. */
import { ANLAR } from '../data/anlar.js';
const GUN = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
export const HAFTA = 12;
/** Bir ana bağlı hatırlatma o anın sorusunu açar; değilse akşam sorusunu. */
const metin = (an) => { const x = ANLAR[an], adres = `https://abmato.com/app/#${x ? 'an=' + an : 'aksam'}`;
  return { AD:x ? `${x.an}: bir matematik sorusu` : 'ABMATO: birlikte 10 dakika', ADRES:adres,
    NOT:`${x ? 'Bir soru yeter; malzeme gerekmez.' : 'Bir etkinlik, bir oyun ya da akşam sorusu.'} Olmadıysa dert etmeyin, sonraki gün deneyin. ${adres}` }; };
const iki = (n) => String(n).padStart(2, '0');
const damga = (d) => `${d.getFullYear()}${iki(d.getMonth() + 1)}${iki(d.getDate())}T${iki(d.getHours())}${iki(d.getMinutes())}00`;

/** gunler: 0 = pazartesi … 6 = pazar · saat: '19:30' */
export function takvimKaydi(gunler, saat, simdi = new Date(), an = ''){
  const { AD, NOT, ADRES } = metin(an);
  const [sa, dk] = saat.split(':').map(Number), G = [...new Set(gunler)].sort();
  const bas = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate(), sa, dk);
  while(bas <= simdi || !G.includes((bas.getDay() + 6) % 7)) bas.setDate(bas.getDate() + 1);
  const son = new Date(bas.getTime() + (ANLAR[an] ? 5 : 15) * 6e4);
  const kural = `FREQ=WEEKLY;BYDAY=${G.map((g) => GUN[g]).join(',')};COUNT=${G.length * HAFTA}`;
  const kacis = (t) => t.replace(/([\\,;])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ABMATO//Hatirlatma//TR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${damga(simdi)}-${Math.random().toString(36).slice(2, 10)}@abmato.com`, `DTSTAMP:${simdi.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${damga(bas)}`, `DTEND:${damga(son)}`, `RRULE:${kural}`, `SUMMARY:${kacis(AD)}`, `DESCRIPTION:${kacis(NOT)}`, `URL:${ADRES}`,
    'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${kacis(AD)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR']
    .map(katla).join('\r\n') + '\r\n';
  const google = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action:'TEMPLATE', text:AD, details:NOT, dates:`${damga(bas)}/${damga(son)}`, ctz:Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul', recur:'RRULE:' + kural });
  return { ics, google, bas };
}
/** Takvim dosyasında bir satır en çok 75 bayt olabilir. */
function katla(satir){
  const kod = new TextEncoder(); let o = '', n = 0;
  for(const h of satir){ const b = kod.encode(h).length; if(n + b > 73){ o += '\r\n '; n = 1; } o += h; n += b; }
  return o;
}
