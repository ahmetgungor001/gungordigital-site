// Derlenmiş sitede iç linkleri ve görsel yollarını kontrol eder: npm run build && npm run kontrol
// Kırık iç link, eski .html adresi veya eski alt alan adına giden link varsa listeler.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const htmller = [];
(function gez(k) {
  for (const d of fs.readdirSync(k, { withFileTypes: true })) {
    const p = path.join(k, d.name);
    if (d.isDirectory()) gez(p);
    else if (d.name.endsWith('.html')) htmller.push(p);
  }
})(DIST);

const var_mi = (yol) => {
  const temiz = decodeURI(yol.split('#')[0].split('?')[0]);
  const p = path.join(DIST, temiz);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};

const sorunlar = [];
for (const f of htmller) {
  const html = fs.readFileSync(f, 'utf8');
  const sayfa = '/' + path.relative(DIST, f).replace(/index\.html$/, '');
  for (const [, ad, deger] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
    if (deger.includes('tarsus.gungordigital.com')) sorunlar.push(`${sayfa}: eski alt alan linki -> ${deger}`);
    if (!deger.startsWith('/') || deger.startsWith('//')) continue;
    if (/\.html(#|$)/.test(deger)) sorunlar.push(`${sayfa}: eski .html linki -> ${deger}`);
    if (!var_mi(deger)) sorunlar.push(`${sayfa}: bulunamadı (${ad}) -> ${deger}`);
  }
}
const tekil = [...new Set(sorunlar)];
console.log(`${htmller.length} sayfa tarandı, ${tekil.length} sorun.`);
tekil.forEach((s) => console.log(' - ' + s));
process.exitCode = tekil.length ? 1 : 0;
