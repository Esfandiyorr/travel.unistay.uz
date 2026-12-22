// One-day city tour of Termez: two museums, a drive and shopping.
// catalog.js adds this row once; later edits are made in the admin panel.
// The photos are described, with their authors, in worker/photos.js.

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
