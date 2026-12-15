import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../src/data/tamirci-rehberi.json', import.meta.url);
const [komut, ...args] = process.argv.slice(2).map((value) => value.trim());
const hata = (mesaj) => { console.error(mesaj); process.exit(1); };
if (komut === 'ara') {
  const bolge = args.join(' ') || 'Tarsus';
  for (const hizmet of ['oto tamir', 'oto elektrik', 'kaporta boya', 'oto mekanik']) {
    const sorgu = 'site:instagram.com ' + bolge + ' ' + hizmet;
    console.log(hizmet + ': https://www.google.com/search?q=' + encodeURIComponent(sorgu));
  }
} else if (komut === 'ekle') {
  const [ad, mahalle, hizmet, hesap, onay] = args;
  if (args.length !== 5 || !ad || !mahalle || !hizmet || !hesap || onay !== '--dogrulandi') {
    hata('Kullanım: node scripts/tamirci-rehberi.mjs ekle "İşletme adı" "Mahalle" "Hizmet" "Instagram profili" --dogrulandi');
  }
  const eslesme = hesap.match(/^(?:https:\/\/(?:www\.)?instagram\.com\/|@)?([a-z\d._]{1,30})\/?$/i);
  if (!eslesme || !/[a-z\d]/i.test(eslesme[1]) || ['p', 'reels', 'reel', 'stories', 'explore', 'accounts', 'direct', 'about', 'developer', 'tv'].includes(eslesme[1].toLowerCase())) hata('Instagram profil adresi veya kullanıcı adı gerekli.');
  const instagram = 'https://www.instagram.com/' + eslesme[1].toLowerCase() + '/';
  const liste = JSON.parse(readFileSync(file, 'utf8'));
  if (liste.some((kayit) => kayit.instagram === instagram)) hata('Bu Instagram hesabı zaten ekli.');
  liste.push({ ad, mahalle, hizmet, instagram });
  writeFileSync(file, JSON.stringify(liste, null, 2) + '\n');
  console.log('Kaydedildi: ' + ad + '. Kayıt, site yeniden yayımlanana kadar ziyaretçilere görünmez.');
} else {
  hata('Kullanım: node scripts/tamirci-rehberi.mjs ara "Tarsus [mahalle]" ya da ekle ... --dogrulandi');
}
