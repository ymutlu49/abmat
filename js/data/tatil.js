/* ABMATO — Tatil planları: yaz (8 hafta) ve yarıyıl (2 hafta) aynı ekranı, denetimi ve PDF düzenini paylaşır. */
import { YAZ, YAZ_DAYANAK, YAZ_HAFTA, yazMi } from './yaz.js';
import { YARIYIL, YARIYIL_DAYANAK, yariyilMi } from './yariyil.js';

export const TATIL = {
  yariyil:{ L:YARIYIL, hafta:2, ad:'Yarıyıl planı', baslik:'Yarıyıl Planı', ikon:'❄️', gun3:'Tatilin içinde', et:'Okuduğu sınıf', adres:'/yariyil-plani', simdi:yariyilMi, dayanak:YARIYIL_DAYANAK,
    giris:'İki hafta. Haftada üç gün, günde yaklaşık 10 dakika. İlk dönemin konularından; kâğıt ödevi yok.', kart:'İki hafta. Haftada üç gün, 10 dakika.',
    oo:'Bu plan 60–72 aylık çocuğa göre. Çocuğunuz daha küçükse haftada yalnız “Elle” gününü yapın.', son:'Bir haftasını yapmak da yeter.' },
  yaz:{ L:YAZ, hafta:YAZ_HAFTA, ad:'Yaz planı', baslik:'Yaz Planı', ikon:'☀️', gun3:'Yazın içinde', et:'Bitirdiği sınıf', adres:'/yaz-plani', simdi:yazMi, dayanak:YAZ_DAYANAK,
    giris:'Haftada üç gün, günde yaklaşık 10 dakika. Kâğıt ödevi yok, tatile gitmek de gerekmez.', kart:'Sekiz hafta. Haftada üç gün, 10 dakika.',
    oo:'Bu plan 1. sınıfa başlayacak çocuğa göre. Çocuğunuz daha küçükse haftada yalnız “Elle” gününü yapın.', son:'' },
};
/** Bugün ana sayfada görünecek plan; yoksa undefined */
export const tatilSimdi = (d = new Date()) => Object.keys(TATIL).find((p) => TATIL[p].simdi(d));
/** Haftalık plandaki sıra: mart–eylül arasında önce yaz, öbür aylarda önce yarıyıl */
export const tatilSira = (d = new Date()) => d.getMonth() >= 2 && d.getMonth() <= 8 ? ['yaz', 'yariyil'] : ['yariyil', 'yaz'];
