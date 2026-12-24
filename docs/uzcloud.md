# Turfirma sayti UzCloud serverida

Sayt 2026-yil 24-dekabrdan beri shu serverda ishlaydi: <https://travel.unistay.uz>, admin panel — <https://travel.unistay.uz/admin> (parol va telefondagi kod bilan).

Server talabalar platformasi (`unistay.uz`) bilan bitta, lekin turfirma alohida konteynerda turadi va platformaning bazasi hamda fayllariga ulanmaydi. HTTPS’ni platformaning Caddy xizmati beradi.

| Nima | Qayerda |
|---|---|
| Kod | `/root/turfirma`, `main` tarmog‘i |
| Konteyner | `turfirma-turfirma-1` |
| Hamma ma’lumot | `turfirma_data` hajmi, konteyner ichida `/data` |
| Baza (turpaketlar, bronlar, xabarlar, matnlar) | `/data/turfirma.sqlite` |
| Rasm va musiqa | `/data/rasmlar` |
| Kunlik zaxira (oxirgi 14 kun, faqat baza) | `/data/zaxira` |
| Admin paroli va zaxira kodlar (faqat xeshi), autentifikator kaliti | `/data/admin.json` |
| HTTPS sozlamasi | platforma repozitoriysi, `deploy/uzcloud/Caddyfile` |

## Kundalik buyruqlar

Hammasi `/root/turfirma/deploy/uzcloud` papkasida bajariladi.

| Ish | Buyruq |
|---|---|
| Yangi versiyani ishga tushirish | `git pull && docker compose up -d --build && docker compose ps` |
| Holat | `docker compose ps` |
| Jurnal | `docker compose logs --tail 50` |
| Qayta ishga tushirish | `docker compose restart` |
| Admin parolini almashtirish | `docker compose exec turfirma node parol.mjs` |
| Telefon ham, zaxira kodlar ham yo‘qolganda | `docker compose exec turfirma node parol.mjs --reset-mfa` |

`main` tarmog‘iga chiqqan kod o‘zi ishga tushmaydi: birinchi buyruqni serverda berish kerak. Yarim daqiqadan keyin `docker compose ps` da `healthy` yozuvi chiqishi kerak.

> **Hech qachon** `docker compose down -v` buyrug‘ini bermang: `-v` baza va rasmlarni o‘chiradi.

### Ikki bosqichli kirish

Platformadagi kabi: paroldan keyin autentifikator ilova (Google Authenticator, Microsoft Authenticator, Aegis) bergan 6 xonali kod so‘raladi. U majburiy: sozlanmaguncha admin panel ochilmaydi.

- **Birinchi kirishda** QR kod chiqadi. Uni ilovada skanerlab, kodni yozing. Keyin 10 ta zaxira kod bir marta ko‘rsatiladi, ularni yozib oling.
- **Telefon yo‘qolsa,** kod o‘rniga zaxira kodlardan birini yozing. Har biri bir marta ishlaydi.
- **Yangi telefon yoki yangi zaxira kodlar:** admin panel → **Kirish himoyasi**.
- **Hammasi yo‘qolsa,** serverda `--reset-mfa` buyrug‘ini bering. Parol o‘zgarmaydi, keyingi kirishda ilova qayta sozlanadi.

Bir marta kirilgach, 7 kun davomida qayta so‘ralmaydi. Telefonda vaqt avtomatik sozlangan bo‘lishi kerak, aks holda kod mos kelmaydi.

### Oldingi versiyaga qaytish

```sh
cd /root/turfirma && git log --oneline -5
git checkout OLDINGI-COMMIT
cd deploy/uzcloud && docker compose up -d --build
```

Yangi versiyaga qaytish uchun `git checkout main` qilib, yangilash buyrug‘ini qayta bering. Yangi versiya baza tuzilishini o‘zgartirgan bo‘lsa, avval maslahatlashing.

## Google qidiruvi

Sayt Google uchun sahifalar ro‘yxatini o‘zi tuzadi: <https://travel.unistay.uz/sitemap.xml>. E’lon qilingan har bir turpaket unga avtomatik tushadi, yashirilgani chiqib ketadi. Admin panel, bron sahifalari va topilmagan manzillar qidiruvga berilmaydi.

Google sahifalarni qachon ko‘rgani [Search Console](https://search.google.com/search-console) da ko‘rinadi. U yerda `unistay.uz` domeni bir marta tasdiqlanadi (DNS’da `TXT` yozuvi), keyin **Sitemaps** bo‘limiga yuqoridagi manzil kiritiladi.

## Zaxira

Sayt bazani har kuni soat 03:00 dan keyin o‘zi nusxalaydi. Bu nusxa serverning o‘zida turadi: server buzilsa, u ham yo‘qoladi. Rasmlar kunlik nusxaga kirmaydi.

**Bazaning qo‘lda nusxasi** (baza tuzilishi o‘zgaradigan har bir yangilanishdan oldin; sayt to‘xtamaydi):

```sh
docker compose exec turfirma node -e "const f='/data/zaxira/qolda-'+Date.now()+'.sqlite'; new (require('node:sqlite').DatabaseSync)('/data/turfirma.sqlite').exec('VACUUM INTO \''+f+'\''); console.log('Zaxira tayyor:', f)"
```

**Hamma ma’lumot, rasmlar bilan** (sayt bir necha soniya to‘xtaydi):

```sh
docker compose stop && docker compose cp turfirma:/data /root/turfirma-nusxa-$(date +%F) ; docker compose start
```

Papkani vaqti-vaqti bilan boshqa kompyuterga ko‘chiring. Unda mijozlarning ismi va telefoni hamda admin kirish kaliti bor: GitHub’ga yoki chatga yuklamang.

## Boshqa serverga o‘rnatish

Server almashsa, sayt shunday o‘rnatiladi. Platforma yangi serverda allaqachon ishlab turgan bo‘lishi kerak, chunki uning Caddy xizmati va `unistay_edge` tarmog‘i ishlatiladi.

1. Platformaning `deploy/uzcloud/Caddyfile` faylida `travel.unistay.uz` bloki borligini tekshiring. Uning nusxasi — `deploy/uzcloud/Caddyfile.travel`.
2. DNS’da `travel` nomli `A` yozuvini yangi server IP manziliga qarating, proksi o‘chiq (DNS only).
3. Saytni ishga tushiring:

   ```sh
   cd /root && git clone https://github.com/Esfandiyorr/travel.unistay.uz.git turfirma
   cd turfirma/deploy/uzcloud && docker compose up -d --build
   ```

4. Ma’lumotni to‘liq nusxadan tiklang (`SANA` o‘rniga nusxa sanasini yozing):

   ```sh
   docker compose stop
   docker compose cp /root/turfirma-nusxa-SANA/. turfirma:/data
   docker run --rm -v turfirma_data:/data node:22-bookworm-slim chown -R node:node /data
   docker compose start
   ```

## Ko‘chirish tarixi

2026-yil 24-dekabrda Cloudflare’dan 21 ta turpaket, 2 ta bron va 13 ta fayl ko‘chirildi (`server/import.js`). Shundan keyin ko‘chirish kaliti o‘chirildi va eski `workers.dev` manzili yopildi. Cloudflare’dagi nusxa vaqtincha zaxira: [cloudflare.md](cloudflare.md).
