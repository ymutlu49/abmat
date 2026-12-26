/* ABMATO — Etkinlik dışındaki içeriklerin öğrenme çıktısı ve süreç bileşeni bağları.
   Yazım: '1.2.2:bc' → MAT.1.2.2, b ve c bileşenleri · 'MAB.1@48-60:aç' → okul öncesi, 48–60 ay, a ve ç
          ':' yoksa çıktının süreç bileşeni yoktur. Eşleme ABMATO’nundur; scripts/program-denetimi.mjs denetler. */
export const ICERIK_PROG = {
  // Beceri Köprüsü
  'sb-giris':      '',
  'sb-sayma1':     'MAB.1@36-48:ab MAB.1@48-60:aç MAB.1@60-72:aç 1.1.1:ac 1.1.2:a',
  'sb-sayma2':     'MAB.1@60-72:ab 1.1.5 2.1.4:b',
  'sb-subitizing': 'MAB.1@36-48:c MAB.1@48-60:c MAB.1@60-72:c 1.1.2:ab',
  'sb-beslik':     'MAB.1@60-72:c MAB.5@48-60:c 1.1.2:b 1.2.4:a',
  'sb-onluk':      '1.1.2:b 1.2.2:b 1.2.4:a 2.2.2:b',
  'sb-yuzluk':     '1.1.5 2.1.3 2.1.4:abc',
  'sb-onceson':    'MAB.1@60-72:de 1.1.1:a 2.1.3',
  'sb-basamak1':   'MAB.1@60-72:ç 1.1.1:ac 1.1.2:b',
  'sb-basamak2':   '2.1.1:abc 2.1.2:ab 3.1.1:abc 3.1.2:ab',
  'sb-on-islem':   'MAB.5@60-72:b MAB.6@60-72:a 1.2.1:ab 1.2.2:ab',
  'sb-yirmi':      '1.2.2:bc 2.2.2:b',
  'sb-cikarma1':   '1.2.1:a 1.2.4:ab 2.2.3:a',
  'sb-cikarma2':   '1.2.2:bc 2.2.2:bc',
  'sb-buyuk-islem':'2.2.2:bc 3.2.1:bc',
  'sb-zorlanma':   '1.2.2:bc 2.2.2:b',
  'sb-olgular1':   '1.2.2:b 2.2.2:b',
  'sb-olgular2':   '2.2.2:bç 2.2.3:b 3.2.1:b',
  'sb-sozel1':     '1.2.1:a 2.2.1:abc',
  'sb-sozel2':     '2.2.1:çde 3.2.6:abc 3.2.7:ab',
  // Oyunlar ekranı
  'oyun-magnitude':'MAB.4@36-48:c MAB.4@48-60:d 1.1.4:a 2.1.3',
  'oyun-struct':   'MAB.1@48-60:c MAB.1@60-72:c 1.1.1:a 1.1.2:a',
  'oyun-sub':      'MAB.1@36-48:c MAB.1@48-60:c MAB.1@60-72:c 1.1.2:a',
  'oyun-nl':       'MAB.1@60-72:de 1.1.5 2.1.3 3.1.10:b 3.1.11:b 4.1.6:ac',
  'oyun-problem':  '1.2.1:ab 1.2.4:ab 2.2.1:be 2.2.3:a 3.2.6:be 4.2.7:be',
  'oyun-fact':     '1.2.2:b 2.2.2:b 2.2.5:b 3.2.3:b',
  'oyun-corsi':    '', // çalışma belleği oyunu: programda matematik çıktısı olarak karşılığı yok
  // Stratejiler ve yer sayı doğrusu
  'str-make10':       '1.1.2:b 1.2.2:bc 2.2.2:b',
  'str-doubles':      '1.2.2:b 2.2.2:b',
  'str-finger_count': 'MAB.1@60-72:c MAB.3@60-72:b 1.1.1:a 1.2.2:a',
  'str-count_on':     '1.1.5 1.2.2:b',
  'str-think_add':    '1.2.4:b 2.2.2:b',
  'str-add_up':       '3.2.1:b 4.2.1:a',
  'str-shift':        '3.2.1:b 4.2.1:b',
  'str-double_mul':   '2.2.4:b 2.2.5:b',
  'str-known_mul':    '3.2.3:b',
  'str-reverse_mul':  '2.2.5:b 3.2.4:b',
  'str-chunking':     '2.1.2:b 2.2.1:c 3.2.2:ab',
  'yer-dogrusu':      'MAB.1@60-72:abde 1.1.5 2.1.3',
  // Çocuk kitapları
  b01:'MAB.1@48-60:çd 1.1.3 1.2.1:a',
  b02:'MAB.3@48-60:ç MAB.4@48-60:d 1.1.4:a',
  b03:'MAB.5@60-72:c 1.2.1:a 2.2.4:a',
  b04:'1.1.8:a 2.1.10:ab 3.1.15:a',
  b05:'1.4.1:ç 2.4.1:ç 3.1.14:b',
  b06:'2.1.11:a 3.1.14:b 3.1.15:ab',
  b07:'2.1.8:b 2.2.1:b 3.1.16:b',
};

/** Yazımı çözer: [{ kod, yas, harf:['a','b'] }] */
export const bagCoz = (s) => (s || '').split(' ').filter(Boolean).map((x) => {
  const [k, h = ''] = x.split(':'), [kod, yas] = k.split('@');
  return { kod:kod.startsWith('MAB') ? kod : 'MAT.' + kod, yas, harf:[...h] };
});
