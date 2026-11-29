# gungordigital.com — Astro sitesi kurulumu

Bu proje, tarsus.gungordigital.com tasarımını aynen koruyarak tek bir site kurar:

| Adres | İçerik |
|---|---|
| `/` | Yeni ana sayfa: fabrika sahnesi + hizmetler + ürünler/oyunlar + çalışma şekli |
| `/tarsus/` | Eski tarsus ana sayfası (yerel hizmetler merkezi) |
| `/tarsus/<hizmet>/` | Eski hizmet sayfaları (içerik aynen taşınır, linkler güncellenir) |
| `/hakkimizda/` | Yeni: kurucu profili |
| `/nasil-calisiyoruz/` | Yeni: şeffaf reklam yönetimi ve örnek haftalık rapor |
| `/oto-servis-uygulamasi/` | Yeni: Usta uygulamasının tanıtım sayfası |
| `/iletisim/`, `/kvkk/`, `/cerez-politikasi/` | Eski tarsus sayfaları |
| `/gizlilik/`, `/kosullar/`, `/veri-silme/` | Eski gungordigital.com sayfaları (mağaza listeleri bu adreslere bağlı, adresleri değişmez) |

Oyunlar kendi alt alan adlarında kalır. Ana sayfa ve footer onlara link verir. Yeni oyun eklemek için `src/data/site.ts` dosyasındaki `OYUNLAR` listesine bir satır ekleyin.

## 1. Eski dosyaları kopyalayın

Eski sayfaların içeriği ve görseller bu projeye kopyalanmaz, sizin repolarınızdan alınır:

```bash
# tarsus.gungordigital.com reposundan
cp <tarsus-repo>/*.html                 eski-site/tarsus/
cp -r <tarsus-repo>/assets/*            public/assets/      # style.css, main.js, fabrika.js, vendor/, görseller

# gungordigital.com reposundan (oyun stüdyosu sitesi)
cp -r <kok-repo>/gizlilik <kok-repo>/kosullar <kok-repo>/veri-silme   eski-site/kok/
cp <kok-repo>/index.html                eski-site/kok/index.html   # sadece Google doğrulama etiketi için
```

`public/assets/site-ek.css` dosyasının üzerine yazmayın; yeni bölümlerin stilleri orada.

## 2. Derleyin ve kontrol edin

```bash
npm install
npm run build      # dist/ klasörüne siteyi, yonlendirme-cikti/ klasörüne yönlendirmeleri üretir
npm run kontrol    # kırık iç link, eski .html linki veya eski alt alan linki varsa listeler
npm run preview    # http://localhost:4321 adresinde önizleme
```

Derleme sırasında `public/assets` içindeki bütün JPG ve PNG görseller WebP'ye çevrilir; HTML, CSS ve JS içindeki referanslar da WebP olarak güncellenir. Sadece `og:image` (WhatsApp/Facebook paylaşım önizlemesi) ve favicon orijinal formatta bırakılır, çünkü bu ikisinde WebP desteği her yerde yok. SVG'ler SVG olarak kalır.

## 3. Yayınlayın (GitHub Pages)

1. Bu projeyi gungordigital.com reposuna koyun (eski oyun stüdyosu dosyalarının yerine). Eski repoyu önce yedekleyin.
2. Repo > Settings > Pages > Source: **GitHub Actions**. `.github/workflows/deploy.yml` her `main` push'unda siteyi yayınlar.
3. `public/CNAME` dosyası `gungordigital.com` olarak hazır.

## 4. Eski tarsus adreslerini yönlendirin

Derleme `yonlendirme-cikti/` klasörüne iki seçenek üretir:

**Önerilen: Cloudflare 301 (domain zaten Cloudflare'de).**
1. Cloudflare > Rules > Redirect Rules > Bulk Redirects > yeni liste oluşturun, `cloudflare-bulk-redirects.csv` dosyasını yükleyin.
2. Listeyi kullanan bir Bulk Redirect kuralı oluşturun.
3. DNS'te `tarsus` CNAME kaydının proxy'sini (turuncu bulut) açın. Proxy kapalıyken yönlendirme çalışmaz.

**Yedek: GitHub Pages'te yönlendirme sayfaları.** `tarsus-repo-icin/` klasöründeki dosyaları tarsus reposunun içeriğinin yerine koyun. Her eski sayfa, yeni adresine anında yönlendirir ve canonical gösterir.

Alt alan adını DNS'ten silmeyin; yönlendirmeler en az bir yıl kalsın.

## 5. Search Console

1. `gungordigital.com` mülküne `https://gungordigital.com/sitemap-index.xml` site haritasını gönderin.
2. Eski tarsus mülkünde site haritasını kaldırın.
3. URL denetimi ile `/`, `/tarsus/` ve 2-3 önemli hizmet sayfası için dizine ekleme isteyin.

## Düzenlenecek yerler

- `src/data/site.ts`: iletişim bilgisi, menü, hizmet listesi, oyunlar, oto servis uygulamasının adresi ve mağaza linkleri (`appStore`, `googlePlay` doluysa sayfada düğme çıkar).
- `src/pages/*.astro`: yeni sayfaların metinleri.
- `/nasil-calisiyoruz/` sayfasındaki rapor rakamları temsili örnektir ve sayfada öyle yazar. Gerçek bir müşteri raporu ekleyecekseniz müşterinin iznini alın.
