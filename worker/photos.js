// A tour's own pictures (the `gallery` column) and the details of photos shipped with the site.

export const MAX_TOUR_PHOTOS = 8;

export function tourPhotos(tour) {
  try {
    const photos = JSON.parse(tour?.gallery || '[]');
    return Array.isArray(photos) ? photos.filter((path) => typeof path === 'string' && path).slice(0, MAX_TOUR_PHOTOS) : [];
  } catch {
    return [];
  }
}

export function photoCaption(path, language) {
  const caption = sitePhotos[path]?.caption;
  return caption ? caption[language] ?? caption.uz : '';
}

// Author and licence of each shipped photo among these paths, once per author and licence.
export function photoCredits(paths) {
  const credits = new Map();
  for (const path of paths) {
    const credit = sitePhotos[path]?.credit;
    if (credit) credits.set(`${credit.author} ${credit.license}`, credits.get(`${credit.author} ${credit.license}`) ?? credit);
  }
  return [...credits.values()];
}

const museumPhotos = 'Jonibek Qo‘zimurodov';
const ccBySa = 'CC BY-SA 4.0';

const illustration = { uz: 'Illyustratsiya', en: 'Illustration', de: 'Illustration' };

// Photos with a credit are from Wikimedia Commons, cropped and resized for the site.
const sitePhotos = {
  '/assets/termiz-arxeologiya.webp': { caption: illustration },
  '/assets/termiz-madaniyat.webp': { caption: illustration },
  '/assets/termiz-savdo.webp': { caption: illustration },
  '/assets/arxeologiya-muzeyi-fon.webp': {
    credit: { author: museumPhotos, license: ccBySa, source: 'https://commons.wikimedia.org/wiki/File:Arxeologiya_muzey_(12).jpg' },
  },
  '/assets/arxeologiya-muzeyi-karta.webp': {
    credit: { author: museumPhotos, license: ccBySa, source: 'https://commons.wikimedia.org/wiki/File:Arxeologiya_muzey_(12).jpg' },
  },
  '/assets/arxeologiya-muzeyi-zal.webp': {
    caption: { uz: 'Termiz arxeologiya muzeyi, asosiy zal', en: 'Termez Archaeological Museum, main hall', de: 'Archäologisches Museum Termiz, Hauptsaal' },
    credit: { author: museumPhotos, license: ccBySa, source: 'https://commons.wikimedia.org/wiki/File:Arxeologiya_muzey_(13).jpg' },
  },
  '/assets/arxeologiya-muzeyi-haykallar.webp': {
    caption: { uz: 'Termiz arxeologiya muzeyi, haykallar', en: 'Termez Archaeological Museum, sculptures', de: 'Archäologisches Museum Termiz, Skulpturen' },
    credit: { author: museumPhotos, license: ccBySa, source: 'https://commons.wikimedia.org/wiki/File:Arxeologiya_muzey_(17).jpg' },
  },
  '/assets/madaniyat-muzeyi.webp': {
    caption: { uz: 'Tarix va madaniyat muzeyi', en: 'Museum of History and Culture', de: 'Museum für Geschichte und Kultur' },
    credit: { author: 'Yormatov Javohir', license: ccBySa, source: 'https://commons.wikimedia.org/wiki/File:Surxondaryo_viloyat_tarix_va_madaniyat_muzeyi.jpg' },
  },
};
