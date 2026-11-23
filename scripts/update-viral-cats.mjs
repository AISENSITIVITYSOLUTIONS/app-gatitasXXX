#!/usr/bin/env node
/**
 * Script de actualización diaria: busca Shorts de gatos virales y reemplaza los menos populares del catálogo.
 * Uso: node scripts/update-viral-cats.mjs
 * Requerimientos: yt-dlp, jq (en PATH)
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CATALOG_FILE = resolve(ROOT, 'src/data/catalog.js');

// Canales populares de gatos
const CAT_CHANNELS = [
  'https://www.youtube.com/@Naughtycats',
  'https://www.youtube.com/@Fluffel',
  'https://www.youtube.com/@Dramecs',
  'https://www.youtube.com/@CuteEpisodes',
  'https://www.youtube.com/@PawViral',
];

/**
 * Ejecuta yt-dlp para obtener Shorts de un canal
 */
function fetchChannelShorts(channelUrl) {
  try {
    const cmd = `yt-dlp --dump-json "${channelUrl}/shorts" --flat-playlist -e 20`;
    const output = execSync(cmd, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] });
    return output
      .split('\n')
      .filter(line => line.trim())
      .map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch (e) {
    console.warn(`⚠ No se pudo obtener ${channelUrl}: ${e.message}`);
    return [];
  }
}

/**
 * Valida que un video sea un Short y sea embebible via oEmbed
 */
async function validateShort(videoId) {
  try {
    const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/shorts/${videoId}&format=json`;
    const res = await fetch(url, { timeout: 5000 });
    if (res.ok) {
      const data = await res.json();
      return {
        valid: true,
        title: data.title,
        author: data.author_name,
        channelId: data.author_url?.split('/').pop(),
      };
    }
    return { valid: false };
  } catch (e) {
    return { valid: false };
  }
}

/**
 * Lee el catálogo actual
 */
function readCatalog() {
  const content = readFileSync(CATALOG_FILE, 'utf-8');
  // Extrae el array CATALOG del archivo JS
  const match = content.match(/export const CATALOG = \[([\s\S]*?)\];/);
  if (!match) throw new Error('No se pudo parsear CATALOG');
  return match[1];
}

/**
 * Obtiene los 10 menos recientes (últimos en el array)
 */
function getLeastRecentIds(catalogContent) {
  const ids = catalogContent.match(/id: '([^']+)'/g).map(m => m.match(/'([^']+)'/)[1]);
  return ids.slice(-10); // Últimos 10
}

/**
 * Reemplaza un ID en el catálogo
 */
function replaceInCatalog(catalogContent, oldId, newEntry) {
  const pattern = new RegExp(
    `\\{\\s*id:\\s*'${oldId}',[^}]*\\},?`,
    's'
  );
  return catalogContent.replace(pattern, newEntry + ',\n  ');
}

/**
 * Crea una entrada de catálogo formateada
 */
function createCatalogEntry(id, title, author, category = 'Cotidiano') {
  const sanitized = title.replace(/'/g, "\\'");
  return `{ id: '${id}', ...yt('${id}'), author: '${author}', title: '${sanitized}', category: '${category}' }`;
}

/**
 * Main
 */
async function main() {
  console.log('🐱 Actualizando catálogo con Shorts virales de gatos...\n');

  // 1. Obtener videos de canales
  console.log('📥 Buscando Shorts virales...');
  const allShorts = [];
  for (const channel of CAT_CHANNELS) {
    const shorts = fetchChannelShorts(channel);
    allShorts.push(...shorts);
    console.log(`  ✓ ${channel}: ${shorts.length} videos`);
  }

  if (allShorts.length === 0) {
    console.log('❌ No se encontraron Shorts');
    process.exit(1);
  }

  // 2. Filtrar y validar
  console.log(`\n🔍 Validando ${allShorts.length} videos...`);
  const validShorts = [];
  for (const short of allShorts.slice(0, 30)) {
    // Limita a los primeros 30 por velocidad
    const videoId = short.id || short.url?.split('/').pop();
    if (!videoId) continue;

    const validation = await validateShort(videoId);
    if (validation.valid) {
      validShorts.push({
        id: videoId,
        title: validation.title,
        author: validation.author || 'Cat Channel',
        views: short.view_count || 0,
      });
      console.log(`  ✓ ${videoId}: "${validation.title}"`);
    }
  }

  if (validShorts.length < 5) {
    console.log('\n❌ No se validaron suficientes videos');
    process.exit(1);
  }

  // 3. Seleccionar los 10 más nuevos/populares
  const toReplace = validShorts.slice(0, 10);
  console.log(`\n✨ Seleccionados ${toReplace.length} videos para reemplazar`);

  // 4. Leer catálogo actual
  let catalogContent = readCatalog();
  const leastRecent = getLeastRecentIds(catalogContent);

  // 5. Reemplazar
  console.log('\n🔄 Reemplazando en catálogo...');
  for (let i = 0; i < toReplace.length && i < leastRecent.length; i++) {
    const newVideo = toReplace[i];
    const oldId = leastRecent[i];
    const entry = createCatalogEntry(
      newVideo.id,
      newVideo.title,
      newVideo.author,
      'Cotidiano'
    );
    catalogContent = replaceInCatalog(catalogContent, oldId, entry);
    console.log(`  ✓ ${oldId} → ${newVideo.id}`);
  }

  // 6. Guardar
  const newCatalogFile = `// Catálogo real. Obligatorios: id, provider, embedUrl y status: 'published'.
// Opcionales: description, category, thumbnailUrl, duration, publishedAt, featured, author, sourceUrl.
const yt = (id) => ({
  provider: 'youtube',
  embedUrl: \`https://www.youtube-nocookie.com/embed/\${id}?rel=0&playsinline=1&modestbranding=1\`,
  thumbnailUrl: \`https://i.ytimg.com/vi/\${id}/oar2.jpg\`,
  thumbnailFallback: \`https://i.ytimg.com/vi/\${id}/hqdefault.jpg\`,
  sourceUrl: \`https://www.youtube.com/shorts/\${id}\`,
  format: 'vertical',
  status: 'published',
});

export const CATALOG = [
${catalogContent}];
`;

  writeFileSync(CATALOG_FILE, newCatalogFile, 'utf-8');
  console.log('\n✅ Catálogo actualizado');
  console.log(`\nÚltima actualización: ${new Date().toISOString()}`);
}

main().catch(e => {
  console.error('❌ Error:', e.message);
  process.exit(1);
});
