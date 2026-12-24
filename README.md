# Unistay

Surxondaryo va xorijiy turpaketlar katalogi. Mijoz safar sanasi hamda kishilar sonini tanlaydi, bron so‘rovini yuboradi va kod orqali holatini tekshiradi. Admin turpaketlar, rasmlar, to‘lov rekvizitlari va bronlarni boshqaradi.

`unistay.uz` manzilida 2026-yil 23-dekabrdan talabalar platformasi turadi. Turfirma sayti `travel.unistay.uz` manziliga va UzCloud serveriga ko‘chirilmoqda: [docs/uzcloud.md](docs/uzcloud.md). Ko‘chirish tugaguncha u Cloudflare Workers’da (`unistay-uz`) ishlaydi va `cloudflare-migration` tarmog‘idan avtomatik yangilanadi.

## Boshqarish

- Sayt manzilining `/admin` sahifasiga kiring: Cloudflare’da administrator emaili, UzCloud’da admin paroli bilan.
- **Turpaketlar** bo‘limida paket qo‘shing yoki tahrirlang: matn, narx, kartochka rasmi, orqa fon rasmi va 8 tagacha qo‘shimcha surat. Yangi turpaket uchun kod yozish yoki GitHub’ga fayl yuklash shart emas.
- **Bosh sahifa** bo‘limida bosh ekran va bo‘limlar rasmlari, yozuvlari hamda musiqani almashtiring.
- **To‘lov sozlamalari** bo‘limida oluvchi nomi, hisob raqami va mijozga ko‘rsatmani saqlang. Faol paketlarda shu rekvizitlar chiqadi.
- **Bronlar** bo‘limida so‘rovni ko‘ring, safarni tasdiqlang yoki bekor qiling. Pul tushganini tekshirgandan keyin to‘lov holatini belgilang.

Boshlang‘ich katalogdagi marshrutlar, narxlar va rasmlar namunaviy. Namunaviy paketlar sinov bronini qabul qiladi va haqiqiy to‘lov rekvizitlarini ko‘rsatmaydi. Haqiqiy paket e’lon qilish uchun ma’lumotlarni tekshirib, turpaket sozlamasidagi **Namunaviy dastur** belgisini olib tashlang.

## Ishga tushirish

Node.js 22 yoki yangirog‘i bilan:

```bash
npm ci
npm run dev
```

`npm run dev` Worker’ni yig‘adi va mahalliy D1 migratsiyalarini qo‘llaydi. Odatdagi manzil `http://127.0.0.1:4173`. Mahalliy ishga tushirish katalog va bron shaklini sinash uchun yetarli. Mahalliy admin panelni sinash uchun `dist/server/.dev.vars` faylida `UNISTAY_ADMIN_EMAIL` qiymatini bering va so‘rovga `oai-authenticated-user-id` hamda shu email yozilgan `oai-authenticated-user-email` sarlavhalarini qo‘shing.

Yig‘ilgan Worker `dist/server/index.js` da, D1 migratsiyalari `drizzle/` da. Cloudflare’da `DB` (D1) va `BUCKET` (R2) ulanadi, admin kirishini Cloudflare Access tekshiradi. Sozlash tartibi: [docs/cloudflare.md](docs/cloudflare.md).

Sayt brauzerdan to‘lov kartasi ma’lumotlarini olmaydi. Bank o‘tkazmasini admin qo‘lda tekshiradi. GitHub repozitoriysi kodni saqlaydi, sayt esa serverda ishlaydigan Worker’ni talab qiladi.

## O‘zgarishni saytga chiqarish

1. O‘zgarishni `cloudflare-migration` asosidagi alohida tarmoqda qiling va mahalliy sinovdan o‘tkazing.
2. Sayt egasi rozi bo‘lgach, uni `cloudflare-migration` tarmog‘iga qo‘shing. Cloudflare Workers Builds saytni o‘zi yig‘ib yangilaydi.
3. GitHub’da shu commit yonidagi **Workers Builds: unistay-uz** tekshiruvi muvaffaqiyatli tugaganini ko‘ring.
