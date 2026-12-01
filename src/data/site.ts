// Sitenin tek ayar dosyası. İletişim bilgisi, menü, oyunlar ve ürünler buradan değişir.

export const SITE = {
  ad: 'Güngör Digital',
  url: 'https://gungordigital.com',
  telefon: '+905444518759',
  telefonGoster: '+90 544 451 87 59',
  eposta: 'destek@gungordigital.com',
  whatsapp: 'https://wa.me/905444518759',
  bolge: 'Tarsus, Mersin',
  // Eski tarsus alt alan adı. Yönlendirme dosyaları bu adresten üretilir.
  eskiAltAlan: 'https://tarsus.gungordigital.com',
};

export const waMesaj = (metin: string) =>
  `${SITE.whatsapp}?text=${encodeURIComponent(metin)}`;

// Her oyun kendi alt alan adında yaşar. Yeni oyun = bu listeye bir satır.
export const OYUNLAR = [
  {
    ad: 'Kelime Oyunu 3D',
    url: 'https://kelimeoyunu3d.gungordigital.com/',
    etiket: 'MOBİL OYUN',
    ozet: 'Harfleri üç boyutlu bir dünyada birleştirip gizli kelimeleri bul.',
  },
  {
    ad: 'Boncuk Kelime Bulmaca',
    url: 'https://boncuk.gungordigital.com/',
    etiket: 'MOBİL OYUN',
    ozet: 'Harf ızgarasında Türkçe, İngilizce ve Almanca gizli kelimeleri bul.',
  },
];

// Oto servis uygulaması. Mağaza linkleri boşsa rozetler gösterilmez.
export const OTO_SERVIS = {
  ad: 'Oto Bakım — Oto Servis Uygulaması',
  uygulamaUrl: 'https://usta.gungordigital.com/',
  appStore: '',
  googlePlay: '',
};

// Hizmet sayfaları: eski dosya adı -> yeni adres. Menü ve footer da bu listeden üretilir.
// ozet dolu olanlar ana sayfadaki kartlarda gösterilir.
export const HIZMETLER = [
  { dosya: 'crm-ve-kurumsal-yazilim', yol: '/tarsus/crm-ve-kurumsal-yazilim/', menu: 'ERP Danışmanlığı ve CRM', etiket: 'DANIŞMANLIK & CRM', ikon: 'kod', ozet: 'ERP seçimi, süreç analizi, ekibin yeni sisteme geçişi ve ihtiyaca özel CRM.' },
  { dosya: 'yapay-zeka-otomasyonu', yol: '/tarsus/yapay-zeka-otomasyonu/', menu: 'Yapay Zekâ Otomasyonu', etiket: 'OTOMASYON', ikon: 'grafik', ozet: 'E-posta, belge işleme ve raporlama gibi tekrar eden işleri azaltan otomasyonlar.' },
  { dosya: 'mobil-uygulama-gelistirme', yol: '/tarsus/mobil-uygulama-gelistirme/', menu: 'Mobil Uygulama', etiket: 'iOS & ANDROID', ikon: 'tel', ozet: 'İşletmenize özel iOS ve Android uygulaması; saha, sipariş ve müşteri takibi.' },
  { dosya: 'google-ads-yonetimi', yol: '/tarsus/google-ads-yonetimi/', menu: 'Google Reklamları', etiket: 'ARAMA & PERFORMANCE MAX', ikon: 'rapor', ozet: 'Arama ve Performance Max kampanyalarının kurulumu, takibi ve raporlanması.' },
  { dosya: 'kurumsal-web-sitesi', yol: '/tarsus/kurumsal-web-sitesi/', menu: 'Kurumsal Web', etiket: 'WEB', ikon: 'kod', ozet: 'Hızlı, mobil uyumlu ve aramada bulunabilir kurumsal web sitesi.' },
  { dosya: 'tarsus-web-tasarim', yol: '/tarsus/web-tasarim/', menu: 'Tarsus Web Tasarım', etiket: 'WEB TASARIM', ikon: 'kod', ozet: '' },
  { dosya: 'tarsus-web-tasarim-firmalari', yol: '/tarsus/web-tasarim-firmalari/', menu: 'Web Tasarım Firması Seçimi', etiket: 'REHBER', ikon: 'tik', ozet: '' },
  { dosya: 'sosyal-medya-reklamciligi', yol: '/tarsus/sosyal-medya-reklamciligi/', menu: 'Sosyal Medya Reklamları', etiket: 'META ADS', ikon: 'grafik', ozet: 'Instagram ve Facebook reklamlarının kurulumu, hedefleme ve haftalık takibi.' },
  { dosya: 'tarsus-sosyal-medya-yonetimi', yol: '/tarsus/sosyal-medya-yonetimi/', menu: 'Sosyal Medya Yönetimi', etiket: 'SOSYAL MEDYA', ikon: 'cari', ozet: '' },
];

// Site geneli sayfalar (eski dosya adı -> yeni adres).
export const GENEL_SAYFALAR = [
  { dosya: 'index', yol: '/tarsus/' },
  { dosya: 'iletisim', yol: '/iletisim/' },
  { dosya: 'kvkk', yol: '/kvkk/' },
  { dosya: 'cerez-politikasi', yol: '/cerez-politikasi/' },
];

// Eski dosya adından yeni adrese. Listede olmayan dosyalar /tarsus/<ad>/ altına gider
// ("tarsus-" öneki atılır).
export function yeniYol(dosya: string): string {
  const hepsi = [...HIZMETLER, ...GENEL_SAYFALAR];
  const bulunan = hepsi.find((s) => s.dosya === dosya);
  if (bulunan) return bulunan.yol;
  return `/tarsus/${dosya.replace(/^tarsus-/, '')}/`;
}

export const MENU = [
  { ad: 'Ana Sayfa', yol: '/' },
  { ad: 'Hizmetler', yol: '/tarsus/#hizmetler', alt: true },
  { ad: 'Ürünler ve Oyunlar', yol: '/#urunler' },
  { ad: 'Nasıl Çalışıyoruz', yol: '/nasil-calisiyoruz/' },
  { ad: 'Hakkımızda', yol: '/hakkimizda/' },
  { ad: 'İletişim', yol: '/iletisim/' },
];
