# Tarsus oto tamirci rehberi

İlk sürüm, sitede mahalle ve hizmete göre arama yapar. İşletme bulunmadan sayfa arama motorlarına açılmaz.

1. `node scripts/tamirci-rehberi.mjs ara "Tarsus Kemalpaşa"` ile arama bağlantılarını üret.
2. Bulduğun profilin herkese açık bir işletme hesabı olduğunu ve adının, hizmetinin ve mahallesinin eşleştiğini işletmenin kendi sitesi, profili veya doğrudan teyidiyle kontrol et. Kişisel hesapları, müşteri bilgilerini, fotoğraf ve yorumları ekleme. Belirsiz kaydı beklet.
3. `node scripts/tamirci-rehberi.mjs ekle "İşletme adı" "Mahalle" "Hizmet" "https://www.instagram.com/hesap/" --dogrulandi` ile doğrulanmış kaydı ekle. Bu komut dışarıya istek göndermez ve siteyi yayımlamaz.
4. `npm run build` sonrası `/tarsus/oto-tamircileri/` sayfasını kontrol et. Yayın onayı alınana kadar değişiklikleri ana dala alma.

Düzeltme veya kaldırma talepleri için sayfada iletişim bağlantısı var. İşletme kayıtlarını düzenlemek ya da kaldırmak için `src/data/tamirci-rehberi.json` dosyasını güncelle.
