// What search engines read: the address and languages of a page, facts about the agency, and
// the lists in robots.txt and sitemap.xml.
import { company, contact } from './contact.js';
import { languages, localizedPath, placesLanguages } from './i18n.js';
import { escapeHtml } from './ui.js';

export const brandName = 'UniStay Travel';

// The site's public address, set by its host (server/main.js). Without it pages name no address.
export const site = { origin: '' };

const absolute = (path) => escapeHtml(new URL(path, site.origin).href);

const structuredData = (data) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c')}</script>`;

// The head tags of a page that search engines may list: its one address and its translations.
export function searchTags({ path, language, choices = languages, data = [] }) {
  if (!site.origin) return '';
  return [
    `<link rel="canonical" href="${absolute(localizedPath(path, language))}">`,
    ...Object.keys(choices).map((key) => `<link rel="alternate" hreflang="${key}" href="${absolute(localizedPath(path, key))}">`),
    `<link rel="alternate" hreflang="x-default" href="${absolute(path)}">`,
    ...data.map(structuredData),
  ].join('\n  ');
}

export function agencyData() {
  if (!site.origin) return [];
  const home = `${site.origin}/`;
  return [
    { '@type': 'WebSite', name: brandName, alternateName: ['Travel UniStay', 'UniStay', new URL(home).hostname], url: home },
    {
      '@type': 'TravelAgency',
      name: brandName,
      legalName: company.name,
      url: home,
      logo: `${site.origin}/assets/unistay-logo.png`,
      image: `${site.origin}/assets/unistay-logo.png`,
      telephone: contact.phone,
      address: { '@type': 'PostalAddress', streetAddress: company.street, addressLocality: 'Termiz', addressRegion: 'Surxondaryo', addressCountry: 'UZ' },
      identifier: { '@type': 'PropertyValue', name: 'Turoperator litsenziyasi', value: company.licence },
      parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Termiz davlat universiteti' },
    },
  ];
}

// Steps from the home page to this page: [name, path] of each.
export const breadcrumbData = (steps) => (site.origin ? [{
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, path], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: new URL(path, site.origin).href,
  })),
}] : []);

export const robotsFile = (origin) => `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;

export function sitemapFile(origin, tours) {
  const address = (path) => escapeHtml(new URL(path, origin).href);
  const pages = [
    { path: '/', choices: languages },
    ...tours.map((tour) => ({ path: `/turlar/${tour.id}`, choices: languages, image: tour.image })),
    { path: '/joylar', choices: placesLanguages },
  ];
  // Each translation is listed as a page of its own and names the others.
  const entries = pages.flatMap(({ path, choices, image }) => Object.keys(choices).map((language) => `  <url>
    <loc>${address(localizedPath(path, language))}</loc>
${Object.keys(choices).map((key) => `    <xhtml:link rel="alternate" hreflang="${key}" href="${address(localizedPath(path, key))}"/>`).join('\n')}${image ? `
    <image:image><image:loc>${address(image)}</image:loc></image:image>` : ''}
  </url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`;
}
