# UniStay turfirma sayti

Surxondaryo va xorijiy turpaketlar katalogi. Mijoz safar sanasi hamda kishilar sonini tanlaydi, bron so‘rovini yuboradi va kod orqali holatini tekshiradi. Admin turpaketlar, rasmlar, to‘lov rekvizitlari va bronlarni boshqaradi.

Jonli sayt: **[travel.unistay.uz](https://travel.unistay.uz)**. U UzCloud serverida, `main` tarmog‘idagi kod bilan ishlaydi. Server buyruqlari va zaxira: [docs/uzcloud.md](docs/uzcloud.md). Cloudflare’da faqat eski zaxira nusxa turibdi: [docs/cloudflare.md](docs/cloudflare.md).

`unistay.uz` boshqa loyiha: talabalar platformasi. Uning kodi `Esfandiyorr/unistay.uz` repozitoriysida.

## Boshqarish

- [travel.unistay.uz/admin](https://travel.unistay.uz/admin) sahifasiga admin paroli va telefondagi autentifikator ilova kodi bilan kiring ([docs/uzcloud.md](docs/uzcloud.md), «Ikki bosqichli kirish»).
- **Turpaketlar** bo‘limida paket qo‘shing yoki tahrirlang: matn, narx, kartochka rasmi, orqa fon rasmi va 8 tagacha qo‘shimcha surat. Yangi turpaket uchun kod yozish yoki GitHub’ga fayl yuklash shart emas.
- **Bosh sahifa** bo‘limida bosh ekran va bo‘limlar rasmlari, yozuvlari hamda musiqani almashtiring.
- **To‘lov** bo‘limida oluvchi nomi, hisob raqami va mijozga ko‘rsatmani saqlang. Faol paketlarda shu rekvizitlar chiqadi.
- **Bronlar** bo‘limida so‘rovni ko‘ring, safarni tasdiqlang yoki bekor qiling. Pul tushganini tekshirgandan keyin to‘lov holatini belgilang.

Boshlang‘ich katalogdagi marshrutlar, narxlar va rasmlar namunaviy. Namunaviy paketlar sinov bronini qabul qiladi va haqiqiy to‘lov rekvizitlarini ko‘rsatmaydi. Haqiqiy paket e’lon qilish uchun ma’lumotlarni tekshirib, turpaket sozlamasidagi **Namunaviy dastur** belgisini olib tashlang.

## Kompyuterda sinash

Node.js 22 yoki yangirog‘i bilan:

```bash
npm ci
npm run dev
```

Sayt `http://127.0.0.1:4173` manzilida, alohida sinov bazasi bilan ochiladi. Bu katalog va bron shaklini sinash uchun yetarli.

Serverdagi versiyani admin panel bilan birga sinash:

```bash
npm run build:uzcloud
export UNISTAY_DATA_DIR=.wrangler/uzcloud UNISTAY_PUBLIC_URL=http://127.0.0.1:3000
node dist/uzcloud/sayt.mjs
```

Sinov admin parolini boshqa oynada, xuddi shu `UNISTAY_DATA_DIR` bilan qo‘ying: `node dist/uzcloud/parol.mjs`.

Sayt kodi `worker/` papkasida, serverga moslash qismi `server/` da, konteyner sozlamasi `deploy/uzcloud/` da. Baza tuzilishi `db/schema.js` va `drizzle/` da: yangi migratsiyani sayt ishga tushganda o‘zi qo‘llaydi.

Sayt brauzerdan to‘lov kartasi ma’lumotlarini olmaydi. Bank o‘tkazmasini admin qo‘lda tekshiradi.

## O‘zgarishni saytga chiqarish

1. `main` asosida yangi tarmoq oching, o‘zgarishni qiling va sinab ko‘ring.
2. Sayt egasi ruxsat bergach, uni `main` tarmog‘iga qo‘shing.
3. Serverda yangi versiyani ishga tushiring:

   ```sh
   cd /root/turfirma/deploy/uzcloud && git pull && docker compose up -d --build && docker compose ps
   ```

`cloudflare-migration` tarmog‘iga hech narsa chiqarmang.
