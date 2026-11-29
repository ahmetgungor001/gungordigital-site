// Eski statik sitelerin HTML dosyalarını okuyup yeni yapıya taşır.
// İçerik (main), başlık, açıklama ve JSON-LD aynen alınır; sadece linkler yeni adreslere çevrilir.
// Klasör yapısı:
//   eski-site/tarsus/*.html          -> tarsus.gungordigital.com reposundaki HTML dosyaları
//   eski-site/kok/<ad>/index.html    -> gungordigital.com reposundaki gizlilik, kosullar, veri-silme sayfaları
import fs from 'node:fs';
import path from 'node:path';
import { SITE, yeniYol } from '../data/site';

const KOK = path.resolve(process.env.ESKI_DIR || 'eski-site');
const TARSUS_DIR = path.join(KOK, 'tarsus');
const KOK_DIR = path.join(KOK, 'kok');

export type EskiSayfa = {
  baslik: string;
  aciklama: string;
  ogGorsel: string;
  mainAttr: string;
  govdeSinif: string;
  main: string;
  jsonld: string[];
  govdeScriptleri: string[];
};

const ilk = (html: string, re: RegExp) => (html.match(re) || [])[1] || '';

function attr(tag: string, ad: string): string {
  return ilk(tag, new RegExp(`${ad}\\s*=\\s*"([^"]*)"`, 'i'));
}

function meta(html: string, ad: string): string {
  const etiketler = html.match(/<meta\b[^>]*>/gi) || [];
  for (const t of etiketler) {
    if (attr(t, 'name') === ad || attr(t, 'property') === ad) return attr(t, 'content');
  }
  return '';
}

// Tek bir linki yeni adrese çevirir. Dış linklere dokunmaz.
export function linkCevir(href: string): string {
  let h = href.trim();
  if (h.startsWith(SITE.eskiAltAlan)) h = h.slice(SITE.eskiAltAlan.length) || '/';
  if (/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(h)) return href;

  const [yolKismi, hash] = h.split('#');
  const ek = hash !== undefined ? `#${hash}` : '';
  const yol = yolKismi.split('?')[0];

  if (yol === '' && hash !== undefined) return href; // sayfa içi
  if (yol === '/' || yol === '') return ek ? `/tarsus/${ek}` : '/';
  if (yol === '/sitemap.xml') return '/sitemap-index.xml';
  if (yol.startsWith('/assets/') || yol.startsWith('assets/')) return href;

  const m = yol.replace(/^\//, '').match(/^([a-z0-9-]+)\.html$/i);
  if (m) return yeniYol(m[1] === 'index' ? 'index' : m[1]) + ek;
  return href;
}

function htmlLinkleriCevir(html: string): string {
  return html.replace(/\b(href)\s*=\s*"([^"]*)"/gi, (_t, a, v) => `${a}="${linkCevir(v)}"`);
}

// JSON-LD içindeki eski alt alan adreslerini yeni adreslere çevirir.
function jsonCevir(json: string): string {
  const esc = SITE.eskiAltAlan.replace(/\./g, '\\.');
  return json.replace(new RegExp(`${esc}(/[a-z0-9-]*(?:\\.html)?)?(#[\\w-]*)?`, 'gi'), (_t, yol = '/', hash = '') => {
    const yeni = linkCevir(`${yol}${hash}`);
    return SITE.url + (yeni === '/' ? '/tarsus/' : yeni);
  });
}

function oku(dosya: string): EskiSayfa | null {
  if (!fs.existsSync(dosya)) return null;
  const html = fs.readFileSync(dosya, 'utf8');
  let mainEtiket = html.match(/<main\b([^>]*)>([\s\S]*)<\/main>/i);
  if (!mainEtiket) {
    // main yoksa body içinden header/footer/script dışını al
    const govde = ilk(html, /<body\b[^>]*>([\s\S]*)<\/body>/i)
      .replace(/<header\b[\s\S]*?<\/header>/gi, '')
      .replace(/<footer\b[\s\S]*?<\/footer>/gi, '')
      .replace(/<script\b[\s\S]*?<\/script>/gi, '');
    mainEtiket = Object.assign(['', '', govde], { index: 0, input: html }) as unknown as RegExpMatchArray;
  }
  const sonrasi = html.includes('</main>') ? html.slice(html.indexOf('</main>')) : '';
  const govdeScriptleri = (sonrasi.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) || [])
    // main.js yerleşimde zaten var; çerez/GTM başlatıcısını ikinci kez yükleme
    .filter((s) => !/assets\/main\.js/.test(s) && !/application\/ld\+json/i.test(s))
    .map((s) => s.replace(/src="\.?\/?assets\//g, 'src="/assets/'));
  const jsonld = (html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || [])
    .map((s) => jsonCevir(s.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '').trim()));

  return {
    baslik: ilk(html, /<title>([\s\S]*?)<\/title>/i).trim(),
    aciklama: meta(html, 'description'),
    ogGorsel: meta(html, 'og:image'),
    mainAttr: mainEtiket ? mainEtiket[1] : '',
    govdeSinif: attr(ilk(html, /(<body\b[^>]*>)/i), 'class'),
    main: mainEtiket ? htmlLinkleriCevir(mainEtiket[2]) : '',
    jsonld,
    govdeScriptleri,
  };
}

export function tarsusDosyalari(): string[] {
  if (!fs.existsSync(TARSUS_DIR)) return [];
  return fs
    .readdirSync(TARSUS_DIR)
    .filter((f) => f.endsWith('.html') && !/^(404|google[0-9a-f]+)\.html$/i.test(f))
    .map((f) => f.replace(/\.html$/, ''));
}

export const tarsusSayfa = (ad: string) => oku(path.join(TARSUS_DIR, `${ad}.html`));

export function kokSayfalari(): string[] {
  if (!fs.existsSync(KOK_DIR)) return [];
  return fs
    .readdirSync(KOK_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(KOK_DIR, d.name, 'index.html')))
    .map((d) => d.name);
}

export const kokSayfa = (ad: string) => oku(path.join(KOK_DIR, ad, 'index.html'));

// Eski ana sayfanın <head> içindeki satır içi scriptleri (dataLayer başlatıcısı gibi).
export function basScriptleri(): string[] {
  const dosya = path.join(TARSUS_DIR, 'index.html');
  if (!fs.existsSync(dosya)) return [];
  const head = ilk(fs.readFileSync(dosya, 'utf8'), /<head\b[^>]*>([\s\S]*?)<\/head>/i);
  return (head.match(/<script\b(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/gi) || []);
}

// Eski ana sayfadaki fabrika sahnesi (3D hero) ve onu çalıştıran script.
export function fabrikaHero(): { html: string; scriptler: string[] } | null {
  const sayfa = tarsusSayfa('index');
  if (!sayfa) return null;
  const bas = sayfa.main.search(/<section\b[^>]*class="[^"]*\bhero\b/i);
  if (bas < 0) return null;
  const son = sayfa.main.slice(bas + 8).search(/<section\b/i);
  const html = son < 0 ? sayfa.main.slice(bas) : sayfa.main.slice(bas, bas + 8 + son);
  const scriptler = sayfa.govdeScriptleri.filter((s) => /fabrika|three/i.test(s));
  return { html, scriptler };
}

// Eski ana sayfadaki Google Fonts stil bağlantısı (aynı yazı tipleri yüklensin diye).
export function fontLinki(): string {
  const dosya = path.join(TARSUS_DIR, 'index.html');
  if (!fs.existsSync(dosya)) return '';
  const linkler = fs.readFileSync(dosya, 'utf8').match(/<link\b[^>]*>/gi) || [];
  const font = linkler.find((l) => /fonts\.googleapis\.com\/css/.test(l) && /stylesheet/.test(l));
  return font ? attr(font, 'href').replace(/&amp;/g, '&') : '';
}

// Google doğrulama meta etiketleri (her iki eski siteden).
export function dogrulamaMetalari(): string[] {
  const sonuc = new Set<string>();
  for (const dosya of [path.join(TARSUS_DIR, 'index.html'), path.join(KOK_DIR, 'index.html')]) {
    if (!fs.existsSync(dosya)) continue;
    const v = meta(fs.readFileSync(dosya, 'utf8'), 'google-site-verification');
    if (v) sonuc.add(v);
  }
  return [...sonuc];
}
