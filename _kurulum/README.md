# Sahne kütüphanesi kurulumu

Bu klasör sitede yayınlanan sayfaların parçası değildir; kurulum dosyalarıdır.

- `sahneler-supabase.sql`: veritabanı tabloları, erişim kuralları (RLS) ve dosya deposu.
- `sahneler_sayfalar.py`: `sahneler/` ve `en/venues/` sayfalarını üretir. Menü ya da metin değişince `python3 _kurulum/sahneler_sayfalar.py` ile yeniden üretin.

Supabase ayarı yapılana kadar sayfalar "hazırlanıyor" yazısı gösterir; site bozulmaz.

## Supabase'i açma (bir kez, ~15 dakika)

1. supabase.com'da hesap açın, **New project** deyin. Bölge: **Central EU (Frankfurt)**. Plan: Free.
2. **SQL Editor**'de `sahneler-supabase.sql` dosyasının tamamını yapıştırıp **Run** deyin.
3. **Authentication > URL Configuration**: Site URL `https://lampofflighting.com`. Redirect URLs'e şunları ekleyin:
   `https://lampofflighting.com/sahneler/**` ve `https://lampofflighting.com/en/venues/**`
4. **Authentication > Emails > SMTP Settings**: kendi e-posta sunucunuzu (info@lampofflighting.com) girin. Supabase'in yerleşik e-postası saatte yalnızca birkaç giriş bağlantısı gönderir.
   İsterseniz "Magic Link" e-posta şablonunu Türkçe/İngilizce yazın.
5. **Project Settings > API**: "Project URL" ve "anon public" anahtarı `assets/sahneler-config.js` içine yazın.
   `service_role` anahtarını asla siteye koymayın.
6. Siteyi yayınladıktan sonra `/sahneler/yonetim/` sayfasında kendi e-postanızla bir kez giriş yapın, sonra SQL Editor'de:
   `insert into public.admins(user_id) select id from auth.users where email = 'SIZIN-EPOSTANIZ';`
7. (Önerilir) **Database > Extensions**'tan `pg_cron`'u açıp SQL dosyasının sonundaki temizlik işini çalıştırın.

Not: Free planda proje 1 hafta hiç kullanılmazsa uyku moduna geçer. Gerçek kullanım başlayınca Pro plana (ayda 25 $'dan başlıyor) geçin.
