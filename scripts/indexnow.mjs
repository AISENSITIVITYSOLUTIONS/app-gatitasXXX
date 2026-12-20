// Avisa a Bing, Yandex, Seznam, Naver y otros buscadores (IndexNow) que
// las páginas del sitemap cambiaron. Correr después de cada deploy:
//   npm run indexnow
// La clave vive en public/<clave>.txt y se publica con el sitio.
const KEY = '3cd30872d60bc89c5e3ed269934ed47b';
const SITE = 'https://gatitasxxx-18.web.app';

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('El sitemap no trae URLs');

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList,
  }),
});
console.log(`IndexNow: ${urlList.length} URLs enviadas → HTTP ${res.status}`);
if (res.status >= 400) process.exit(1);
