# Mustafa Yıldız · Portfolyo

**Canlı:** https://mustafa-yildiz-portfolyo.vercel.app

Sohbet arayüzlü kişisel portfolyo sitesi. Tasarım Figma'da (Figma Make kod katmanı) hazırlandı. Next.js'e taşınırken Payload CMS kaldırıldı.

- **Sohbet:** Tarayıcıda çalışan, anahtar kelime eşleştirmeli hazır cevaplar. API anahtarı gerektirmez.
- **Sayfalar:** Projeler, proje detayları, Deneyim, Hakkında, Yorum Bırak, İletişim. Yönlendirme `#/...` hash adresleriyle yapılır.
- **Projeler:** Aktif, planlanan ve arşiv olarak ayrılır. Her proje sayfasında "nasıl çalışır" anlatımı ve kutulu iş akış diyagramı, uygun olanlarda açık ve koyu temaya göre değişen arayüz galerisi vardır. Bunlar sayfadaki kartlara basınca kendi penceresinde açılır. Fissio, Yankı, Sezgen, İNÜ-SKOP, NotchGlow, BEP-Köprü ve Mühürdar'ın, uygulamanın kendi renk ve düzeniyle çizilmiş, denenebilen birer örneği vardır; sohbetteki "Önizle" düğmesi de bunları açar (`src/demos/`, renkler `src/demos/looks.ts`).
- **Yorumlar:** Upstash Redis'te tutulur. Yeni not "onay bekliyor" durumunda kaydedilir ve `/yonetim` sayfasından onaylanınca yayınlanır.
- **Ziyaretçiler:** Siteye girenler `/yonetim` sayfasında listelenir: zaman, yaklaşık konum (şehir/ülke), cihaz, tarayıcı, giriş sayfası ve geldiği site. IP adresi ziyaret kaydına yazılmaz; kayıtlar 30 gün tutulur. Botlar ve yönetime giriş yapılmış tarayıcı sayılmaz, 30 dakika içindeki tekrarlar tek ziyarettir. Konum yalnızca Vercel'de görünür.
- **GitHub etkinliği:** Hakkında sayfasında ve GitHub önizlemesinde katkı takvimi, bu ayın commit dağılımı ve yeni depolar. Veri sunucuda GitHub GraphQL API'sinden çekilir, CDN'de bir saat önbelleğe alınır. `GITHUB_TOKEN` yoksa bölüm gizlenir.
- **Tema ve dil:** Koyu/açık tema, TR/EN.

## Yığın
Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · Upstash Redis · Vercel

## Çalıştırma
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # üretim derlemesi
```
Yerelde yorumları denemek için `.env.example` dosyasını `.env.local` adıyla kopyalayıp doldur. Değişkenler boşsa site çalışır, yalnızca yorum listesi "yüklenemedi" uyarısı gösterir.

## İçeriği düzenleme
Tüm metinler `src/portfolio.ts` içinde: projeler, deneyim, biyografi, teknoloji yığını, bağlantılar, e-posta. Proje görselleri `public/projects/`, arka plan ve avatar `public/portfolio/` altında.

## Vercel'e yayınlama
1. Vercel'de **Add New → Project** ile bu GitHub deposunu içe aktar. Framework otomatik olarak Next.js seçilir.
2. Proje sayfasında **Storage → Upstash (Redis)** ile ücretsiz bir veritabanı oluşturup projeye bağla. `KV_REST_API_URL` ve `KV_REST_API_TOKEN` değişkenleri otomatik eklenir.
3. **Settings → Environment Variables** altına `ADMIN_TOKEN` ekle: en az 24 karakterlik, tahmin edilemez bir anahtar.
   GitHub etkinliği için `GITHUB_TOKEN` da ekle: GitHub'da fine-grained bir token, "Public repositories" erişimiyle, ek izin gerekmez.
4. Yeniden dağıt (Redeploy). `main` dalına yapılan her push otomatik yayınlanır.

## Yönetim
`/yonetim` adresine gir, `ADMIN_TOKEN` değerini yaz. Bekleyen notları onaylayabilir ya da silebilir, yayındaki notları kaldırabilirsin. Aynı adresten 10 dakikada en fazla 5 not gönderilebilir. Anahtar 10 dakikada 10 kez yanlış girilirse o adresten yönetim girişi, süre dolana kadar kapanır.

## Lisans
MIT. Ayrıntılar `LICENSE` dosyasında. Fotoğraflar ve proje görselleri bu lisansın kapsamında değildir.
