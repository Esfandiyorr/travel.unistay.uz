// Two one-day city tours of Termez with the same programme and their own words and pictures.
// catalog.js adds each row once; later edits are made in the admin panel.
// The pictures are described, with their authors, in worker/photos.js.

export const termezCityTour = {
  id: 'termiz-shahri-boylab',
  title: 'Termiz shahri bo‘ylab sayohat',
  category: 'domestic',
  location: 'Termiz',
  days: 1,
  price: 250000,
  image: '/assets/arxeologiya-muzeyi-karta.webp',
  background: '/assets/arxeologiya-muzeyi-fon.webp',
  gallery: [
    '/assets/arxeologiya-muzeyi-zal.webp',
    '/assets/arxeologiya-muzeyi-haykallar.webp',
    '/assets/madaniyat-muzeyi.webp',
  ],
  sortOrder: 1,
  summary: 'Bir kunda Termiz bilan tanishing: ikki muzey, mashinada shahar bo‘ylab sayr va Termiz Free Zone’da xarid.',
  itinerary: [
    '09:00 · Termiz arxeologiya muzeyi: qadimiy topilmalar bilan tanishuv.',
    '10:30 · Tarix va madaniyat muzeyi: mahalliy san’at va an’analar.',
    '12:00 · Mashinada Termiz bo‘ylab bir soatlik sayr.',
    '13:00 · Termiz Free Zone savdo majmuasida xarid uchun erkin vaqt.',
  ].join('\n'),
  included: 'Ikki muzeyga kirish chiptalari\nShahar bo‘ylab mashinada 1 soatlik sayr\nGid xizmati',
  excluded: 'Tushlik\nShaxsiy xaridlar',
  translations: {
    en: {
      title: 'Termez City Tour',
      location: 'Termez',
      summary: 'Get to know Termez in one day: two museums, a drive around the city and shopping at Termez Free Zone.',
      itinerary: [
        '09:00 · Termez Archaeological Museum: ancient finds.',
        '10:30 · Museum of History and Culture: local arts and traditions.',
        '12:00 · One-hour drive around Termez.',
        '13:00 · Free time for shopping at the Termez Free Zone centre.',
      ].join('\n'),
      included: 'Admission to both museums\nOne-hour city drive\nGuide service',
      excluded: 'Lunch\nPersonal shopping',
    },
    de: {
      title: 'Stadtrundfahrt durch Termiz',
      location: 'Termiz',
      summary: 'Termiz an einem Tag: zwei Museen, eine Rundfahrt mit dem Auto und Einkaufen in der Termiz Free Zone.',
      itinerary: [
        '09:00 · Archäologisches Museum Termiz: antike Funde.',
        '10:30 · Museum für Geschichte und Kultur: lokale Kunst und Traditionen.',
        '12:00 · Einstündige Stadtrundfahrt mit dem Auto.',
        '13:00 · Zeit zum Einkaufen in der Termiz Free Zone.',
      ].join('\n'),
      included: 'Eintritt in beide Museen\nEinstündige Stadtrundfahrt\nReiseleitung',
      excluded: 'Mittagessen\nPersönliche Einkäufe',
    },
  },
};

export const cityTour = {
  id: 'termiz-shahar', title: 'Shahar bo‘ylab', category: 'domestic', location: 'Termiz',
  days: 1, price: 250000, image: '/assets/termiz-shahar.webp',
  background: '/assets/termiz-shahar-fon.webp',
  gallery: ['/assets/termiz-arxeologiya.webp', '/assets/termiz-madaniyat.webp', '/assets/termiz-savdo.webp'],
  summary: 'Termizning ikki muzeyini tomosha qiling, mashinada shaharni aylaning va Termiz Free Zone savdo majmuasida xarid qiling.',
  itinerary: '09:00 · Termiz arxeologiya muzeyida qadimiy topilmalar bilan tanishuv.\n10:30 · Madaniyat muzeyida mahalliy san’at va an’analar.\n12:00 · Mashinada Termiz bo‘ylab bir soatlik sayohat.\n13:00 · Termiz Free Zone savdo majmuasida xaridlar uchun erkin vaqt.',
  included: 'Ikki muzeyga kirish chiptalari\nShahar bo‘ylab mashinada 1 soatlik sayohat\nGid xizmati',
  sortOrder: 1,
  translations: {
    en: {
      title: 'City tour', location: 'Termez',
      summary: 'Explore two museums, take a scenic drive through Termez and shop at the Termez Free Zone shopping centre.',
      itinerary: '09:00 · Ancient finds at the Termez Archaeological Museum.\n10:30 · Local arts and traditions at the Museum of Culture.\n12:00 · One-hour drive around Termez.\n13:00 · Free time for shopping at Termez Free Zone.',
      included: 'Admission to both museums\nOne-hour city tour by car\nGuide service',
    },
    de: {
      title: 'Stadtrundfahrt', location: 'Termiz',
      summary: 'Besuchen Sie zwei Museen, entdecken Sie Termiz bei einer Rundfahrt und kaufen Sie im Einkaufszentrum Termiz Free Zone ein.',
      itinerary: '09:00 · Antike Funde im Archäologischen Museum von Termiz.\n10:30 · Lokale Kunst und Traditionen im Kulturmuseum.\n12:00 · Einstündige Stadtrundfahrt mit dem Auto.\n13:00 · Zeit zum Einkaufen in der Termiz Free Zone.',
      included: 'Eintritt in beide Museen\nEinstündige Stadtrundfahrt mit dem Auto\nReiseleitung',
    },
  },
};
