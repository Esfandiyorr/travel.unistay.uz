# Turfirma saytini UzCloud serveriga ko‘chirish

Sayt talabalar platformasi (`unistay.uz`) turgan serverda, alohida konteynerda ishlaydi. Manzili — `travel.unistay.uz`. Platformaning bazasi va fayllariga ulanmaydi. HTTPS’ni platformaning Caddy xizmati beradi.

| Nima | Qayerda |
|---|---|
| Baza (turpaketlar, bronlar, xabarlar, matnlar) | `turfirma_data` hajmi, `/data/turfirma.sqlite` |
| Rasm va musiqa | `/data/rasmlar` |
| Kunlik zaxira (oxirgi 14 kun, faqat baza) | `/data/zaxira` |
| Admin paroli (faqat xeshi) | `/data/admin.json` |

## Ko‘chirish

**1. Platformaning Caddyfile fayli.** `deploy/uzcloud/Caddyfile.travel` matnini platforma repozitoriysidagi `deploy/uzcloud/Caddyfile` oxiriga qo‘shing. Keyin serverda:

```sh
cd /root/unistay && git pull
cd deploy/uzcloud && docker compose up -d --no-deps --force-recreate caddy
```

**2. DNS.** Cloudflare’da `unistay.uz` domeniga yangi yozuv qo‘shing: turi `A`, nomi `travel`, qiymati — `unistay.uz` ning `A` yozuvidagi IP manzil, proksi o‘chiq (DNS only). Mavjud yozuvlarga tegmang.

**3. Saytni ishga tushirish.** Serverda:

```sh
cd /root && git clone https://github.com/Esfandiyorr/travel.unistay.uz.git turfirma
cd turfirma/deploy/uzcloud
docker compose up -d --build
docker compose exec turfirma node parol.mjs
```

Oxirgi buyruq admin parolini so‘raydi (kamida 12 belgi).

**4. Ma’lumotni ko‘chirish.** Kalit yarating: `openssl rand -hex 32`. Cloudflare’da `unistay-uz` → **Settings → Variables and Secrets** bo‘limiga `UNISTAY_EXPORT_KEY` nomli **Secret** qilib qo‘ying. Kalitni chatga yozmang. Keyin serverda:

```sh
docker compose exec turfirma node kochirish.mjs https://unistay-uz.HISOB.workers.dev
```

Manzil Cloudflare’dagi **Settings → Domains & Routes** bo‘limida yozilgan. Buyruq kalitni so‘raydi, rasmlarni va bazani ko‘chiradi, oxirida sonini yozadi. Yangi saytda yangi bron yoki xabar paydo bo‘lguncha uni takrorlash mumkin.

**5. Tekshirish.** `https://travel.unistay.uz` va `https://travel.unistay.uz/admin` ni oching. Turpaketlar, rasmlar va bronlar joyidaligini ko‘ring.

**6. Tugatish.** Cloudflare’dagi `UNISTAY_EXPORT_KEY` ni o‘chiring. Eski manzilda yangi bronlar qolib ketmasligi uchun **Domains & Routes** bo‘limida uning manzilini o‘chiring. Loyihaning o‘zini va bazasini 2–3 hafta saqlab turing.

## Keyin

| Ish | Buyruq (`/root/turfirma/deploy/uzcloud` papkasida) |
|---|---|
| Yangi versiya | `git pull && docker compose up -d --build` |
| Holat | `docker compose ps` va `docker compose logs --tail 50` |
| Parolni almashtirish | `docker compose exec turfirma node parol.mjs` |
| Hamma ma’lumotni nusxalash | `docker compose cp turfirma:/data ./nusxa-$(date +%F)` |

`docker compose down -v` buyrug‘ini **hech qachon** bermang: u baza va rasmlarni o‘chiradi.

Kunlik zaxira serverning o‘zida turadi. Server buzilsa u ham yo‘qoladi, shuning uchun nusxani vaqti-vaqti bilan boshqa joyga ko‘chiring. Unda mijozlarning ismi va telefoni bor: uni GitHub’ga yoki chatga yuklamang.
