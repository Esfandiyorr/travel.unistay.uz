# Cloudflare: faqat zaxira

Turfirma sayti 2026-yil 24-dekabrgacha Cloudflare’da ishlagan. Endi u UzCloud serverida: [uzcloud.md](uzcloud.md). Cloudflare’da ko‘chirish kunidagi nusxa turibdi. Keyingi bronlar va o‘zgarishlar unga tushmaydi.

| Nima | Nomi |
|---|---|
| Loyiha (Worker) | `unistay-uz` |
| Baza (D1) | `unistayuz` |
| Rasmlar (R2) | `unistay-media` |
| Kod tarmog‘i | `cloudflare-migration` |

`unistay.uz` domenining DNS yozuvlari ham Cloudflare’da turadi. Ular zaxira emas: platforma va turfirma sayti shu yozuvlar bilan ochiladi.

## Qoidalar

- `cloudflare-migration` tarmog‘iga hech narsa chiqarmang. Har bir chiqarish eski saytni qayta yig‘adi va yopilgan `workers.dev` manzilini qayta ochib yuborishi mumkin (`scripts/build-cloudflare.mjs`, `workers_dev`).
- Loyihaga, bazaga va rasmlarga 2–3 hafta tegmang.

## Zaxirani o‘chirish

2027-yil yanvar o‘rtalaridan keyin, faqat sayt egasi qaror qilsa. Oldin tekshiring:

- UzCloud’dagi saytda hamma turpaket, rasm va bron joyida;
- hamma ma’lumotning to‘liq nusxasi serverdan tashqarida saqlangan ([uzcloud.md](uzcloud.md), «Zaxira»).

Keyin Cloudflare’da shu tartibda o‘chiring: `unistay-uz` loyihasi, `unistayuz` bazasi, `unistay-media` ombori. `unistay.uz` domeniga va DNS yozuvlariga tegmang.

Vaqtincha qaytish kerak bo‘lib qolsa, avval maslahatlashing: eski nusxada ko‘chirishdan keyingi bronlar yo‘q. Eski sozlash yo‘riqnomasi shu faylning git tarixida saqlangan.
