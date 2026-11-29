// Derleme sırasında eski -> yeni adres eşlemesini üretir.
// scripts/sonislem.mjs bunu okuyup yönlendirme dosyalarını oluşturur ve dist'ten siler.
import { tarsusDosyalari } from '../lib/eski';
import { yeniYol, SITE } from '../data/site';

export function GET() {
  const eslesme = tarsusDosyalari().map((dosya) => ({
    eski: dosya === 'index' ? '/' : `/${dosya}.html`,
    yeni: `${SITE.url}${yeniYol(dosya)}`,
  }));
  return new Response(JSON.stringify({ eskiAltAlan: SITE.eskiAltAlan, eslesme }, null, 2));
}
