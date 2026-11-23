# Actualización Automática de Videos Virales de Gatos

Este sistema actualiza automáticamente el catálogo de Gatit@s cada día con los Shorts de gatos más virales de YouTube.

## Requisitos

- **Local:** `yt-dlp`, `jq`, `node`, `npm`
- **GitHub Actions:** Automático (se ejecuta cada día a las 9 AM UTC)

## Instalación

### En tu PC (ejecución manual)

```bash
# Instala yt-dlp
pip install yt-dlp

# En macOS
brew install jq

# En Ubuntu/Debian
sudo apt-get install jq

# En Windows (con Chocolatey)
choco install jq
```

### Configuración de GitHub Actions (automático)

1. Ve a **Settings** → **Secrets and variables** → **Actions**
2. Crea un nuevo secret: `FIREBASE_TOKEN`
3. Obtén tu token de Firebase:
   ```bash
   firebase login:ci
   ```
4. Copia el token en el secret

El workflow ya está configurado para ejecutarse **cada día a las 3 AM (Hora México)**.

## Uso

### Ejecución Manual (Local)

```bash
npm run update-viral
```

Esto:
1. Busca Shorts de gatos en canales populares
2. Valida que se puedan incrustar
3. Reemplaza los 10 menos recientes del catálogo
4. Compila la app
5. Hace commit automático

### Ejecución Automática (GitHub Actions)

- **Se ejecuta cada día a las 9 AM UTC** (3 AM México)
- Si hay cambios, hace commit automático a `master`
- Compila y deploya a Firebase Hosting automáticamente
- No requiere intervención

### Ejecución Manual desde GitHub

1. Ve a la pestaña **Actions**
2. Selecciona **🐱 Update Viral Cats Daily**
3. Haz clic en **Run workflow**
4. Se ejecutará en segundos

## Canales Monitoreados

El script busca Shorts virales en estos canales:

- `@Naughtycats`
- `@Fluffel`
- `@Dramecs`
- `@CuteEpisodes`
- `@PawViral`

Para agregar más canales, edita `scripts/update-viral-cats.mjs`:

```javascript
const CAT_CHANNELS = [
  'https://www.youtube.com/@TuCanal', // Nuevo
  // ...
];
```

## Cómo Funciona

```
1. yt-dlp descarga metadatos de Shorts
   ↓
2. Filtra por view_count y validez
   ↓
3. Valida con oEmbed (YouTube lo permite incrustar)
   ↓
4. Reemplaza los 10 menos recientes del catálogo
   ↓
5. Compila la app (genera OG images, sitemap)
   ↓
6. Si hay cambios, hace commit y push
   ↓
7. Firebase Hosting se actualiza automáticamente
```

## Logs y Debugging

### Local

```bash
# Ver qué va a hacer sin cambiar nada
npm run update-viral

# Ver el diff del catálogo
git diff src/data/catalog.js
```

### GitHub Actions

1. Ve a **Actions** → **🐱 Update Viral Cats Daily**
2. Haz clic en la ejecución más reciente
3. Expand **Run update script** para ver los logs

## Rollback

Si algo salió mal:

```bash
git revert <commit-hash>
firebase deploy --only hosting
```

O simplemente revierte el catálogo manualmente y haz push:

```bash
git checkout HEAD~1 src/data/catalog.js
git commit -m "revert: catálogo a versión anterior"
git push
```

## Notas

- El script respeta los límites de YouTube (no hace requests excesivos)
- Valida cada video con oEmbed antes de incluirlo
- Solo reemplaza videos que tengan título y autor válidos
- Si no hay cambios, no hace commit (ahorra espacio)
- Genera OG images automáticamente para cada nuevo video

---

**Última actualización:** 2026-10-25
