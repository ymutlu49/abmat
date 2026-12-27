/* Eski tarayıcılar inset, padding-inline, margin-block gibi kısaltmaları tanımaz ve satırı atar (Chrome < 87, Safari < 14.1).
   Derlemede aynı anlama gelen eski özelliklere çevrilir; kaynak dosyalar kısa kalır. Yazı yönü soldan sağadır. */
const bol = (v) => { const L = []; let d = 0, s = ''; for (const c of v.trim()) { if (c === '(') d++; if (c === ')') d--; if (/\s/.test(c) && !d) { if (s) L.push(s); s = ''; } else s += c; } if (s) L.push(s); return L; };
const YON = { inline:['left', 'right'], block:['top', 'bottom'] };
export function eskiCss(css) {
  return css
    .replace(/(^|[;{"\s])inset:\s*([^;}"]+)/g, (_, on, v) => { const onemli = /!important/.test(v) ? '!important' : '', [a, b = a, c = a, d = b] = bol(v.replace('!important', '')); return `${on}top:${a}${onemli};right:${b}${onemli};bottom:${c}${onemli};left:${d}${onemli}`; })
    .replace(/(^|[;{"\s])(padding|margin)-(inline|block):\s*([^;}"]+)/g, (_, on, p, y, v) => { const onemli = /!important/.test(v) ? '!important' : '', [a, b = a] = bol(v.replace('!important', '')); return `${on}${p}-${YON[y][0]}:${a}${onemli};${p}-${YON[y][1]}:${b}${onemli}`; })
    .replace(/(^|[;{"\s])(padding|margin)-(inline|block)-(start|end):/g, (_, on, p, y, u) => `${on}${p}-${YON[y][u === 'start' ? 0 : 1]}:`);
}
