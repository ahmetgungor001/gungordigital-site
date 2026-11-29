// Derleme sonrası:
// 1) dist/assets içindeki JPG/PNG görselleri WebP'ye çevirir
// 2) HTML, CSS ve JS içindeki görsel referanslarını .webp yapar
//    (og:image, twitter:image ve favicon hariç: paylaşım önizlemeleri ve tarayıcı ikonu için PNG/JPG daha uyumlu)
// 3) Eski tarsus alt alan adı için yönlendirme dosyalarını üretir
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIST = path.resolve('dist');
const CIKTI = path.resolve('yonlendirme-cikti');

function dosyalar(klasor, uzantilar) {
  if (!fs.existsSync(klasor)) return [];
  return fs.readdirSync(klasor, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(klasor, d.name);
    if (d.isDirectory()) return dosyalar(p, uzantilar);
    return uzantilar.test(d.name) ? [p] : [];
  });
}

// 1) WebP dönüşümü
const gorseller = dosyalar(path.join(DIST, 'assets'), /\.(jpe?g|png)$/i);
let cevrilen = 0;
for (const g of gorseller) {
  const hedef = g.replace(/\.(jpe?g|png)$/i, '.webp');
  if (fs.existsSync(hedef)) continue;
  await sharp(g).webp({ quality: 82, effort: 5 }).toFile(hedef);
  cevrilen++;
}

// 2) Referansları güncelle
const webpVar = new Set(dosyalar(path.join(DIST, 'assets'), /\.webp$/i).map((p) => '/' + path.relative(DIST, p).split(path.sep).join('/')));
const gorselRe = /((?:\/|\.\/|\.\.\/)?assets\/[\w./-]+?)\.(jpe?g|png)\b/gi;
const korunanEtiket = /<meta[^>]+(?:og:image|twitter:image)[^>]*>|<link[^>]+rel="(?:icon|apple-touch-icon|shortcut icon)"[^>]*>/gi;

function cevir(metin) {
  return metin.replace(gorselRe, (tam, yol) => {
    const mutlak = '/' + yol.replace(/^(\.\.\/|\.\/|\/)+/, '');
    return webpVar.has(`${mutlak}.webp`) ? `${yol}.webp` : tam;
  });
}

let guncellenen = 0;
for (const f of dosyalar(DIST, /\.(html|css|js)$/i)) {
  const eski = fs.readFileSync(f, 'utf8');
  let yeni;
  if (f.endsWith('.html')) {
    const korunanlar = [];
    yeni = eski.replace(korunanEtiket, (m) => { korunanlar.push(m); return `__KORUNAN_${korunanlar.length - 1}__`; });
    yeni = cevir(yeni).replace(/__KORUNAN_(\d+)__/g, (_m, i) => korunanlar[Number(i)]);
    // sayfa başı görseli (LCP) öncelikli indirilsin
    yeni = yeni.replace(/<img class="page-art"(?![^>]*fetchpriority)/, '<img class="page-art" fetchpriority="high"');
  } else {
    yeni = cevir(eski);
  }
  if (yeni !== eski) { fs.writeFileSync(f, yeni); guncellenen++; }
}

// 3) Yönlendirme dosyaları
const jsonYolu = path.join(DIST, 'yonlendirmeler.json');
let yonlendirmeSayisi = 0;
if (fs.existsSync(jsonYolu)) {
  const { eskiAltAlan, eslesme } = JSON.parse(fs.readFileSync(jsonYolu, 'utf8'));
  fs.rmSync(jsonYolu);
  fs.rmSync(CIKTI, { recursive: true, force: true });
  fs.mkdirSync(path.join(CIKTI, 'tarsus-repo-icin'), { recursive: true });

  // Cloudflare Bulk Redirects CSV: kaynak, hedef, durum kodu, ...
  const host = eskiAltAlan.replace(/^https?:\/\//, '');
  const satirlar = eslesme.map(({ eski, yeni }) => `${host}${eski},${yeni},301,,,true,true`);
  fs.writeFileSync(path.join(CIKTI, 'cloudflare-bulk-redirects.csv'), satirlar.join('\n') + '\n');

  // Cloudflare kullanılamazsa: tarsus reposuna konacak yönlendirme sayfaları
  for (const { eski, yeni } of eslesme) {
    const dosya = eski === '/' ? 'index.html' : eski.replace(/^\//, '');
    const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Taşındı</title>`
      + `<link rel="canonical" href="${yeni}"><meta name="robots" content="noindex">`
      + `<meta http-equiv="refresh" content="0; url=${yeni}"><script>location.replace(${JSON.stringify(yeni)})</script>`
      + `</head><body><p>Bu sayfa taşındı: <a href="${yeni}">${yeni}</a></p></body></html>\n`;
    fs.writeFileSync(path.join(CIKTI, 'tarsus-repo-icin', dosya), html);
  }
  fs.writeFileSync(path.join(CIKTI, 'tarsus-repo-icin', 'CNAME'), `${host}\n`);
  yonlendirmeSayisi = eslesme.length;
}

console.log(`WebP: ${cevrilen} görsel çevrildi, ${guncellenen} dosyada referans güncellendi. Yönlendirme: ${yonlendirmeSayisi} adres.`);
