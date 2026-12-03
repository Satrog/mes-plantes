import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function readGitMetadata(): { commitDate: string; commitSha: string } {
  let commitDate = ''
  let commitSha = (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7)

  try {
    commitDate = execSync('git log -1 --format=%cI', {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    // Fallback below if git is unavailable
  }

  if (!commitSha) {
    try {
      commitSha = execSync('git rev-parse --short HEAD', {
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim()
    } catch {
      // Optional
    }
  }

  if (!commitDate) {
    commitDate = new Date().toISOString()
  }

  return { commitDate, commitSha }
}

function mesPlantesPwaPlugin(): Plugin {
  return {
    name: 'mes-plantes-pwa-sw',
    apply: 'build',
    writeBundle(options, bundle) {
      const outDir = options.dir ? path.resolve(options.dir) : path.resolve('dist')
      const assetFiles = new Set<string>([
        './',
        './index.html',
        './manifest.webmanifest',
        './favicon.svg',
        './icon-192.png',
        './icon-512.png',
        './apple-touch-icon.png',
      ])

      for (const fileName of Object.keys(bundle)) {
        if (!fileName.endsWith('.map')) {
          assetFiles.add(`./${fileName}`)
        }
      }

      const cacheVersion = `mes-plantes-v1-${Date.now()}`
      const precacheList = JSON.stringify(Array.from(assetFiles), null, 2)

      const swContent = `const CACHE_NAME = ${JSON.stringify(cacheVersion)};
const PRECACHE_URLS = ${precacheList};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('mes-plantes-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match('./index.html')
            .then((r) => r || caches.match('./'))
            .then(
              (r) =>
                r ||
                new Response('Application hors ligne', {
                  status: 503,
                  statusText: 'Service Unavailable',
                  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
                })
            )
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(
          () =>
            new Response('Ressource indisponible hors ligne', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
        );
    })
  );
});
`
      fs.writeFileSync(path.join(outDir, 'sw.js'), swContent, 'utf-8')
    },
  }
}

const gitMeta = readGitMetadata()

export default defineConfig({
  plugins: [react(), mesPlantesPwaPlugin()],
  define: {
    __APP_COMMIT_DATE__: JSON.stringify(gitMeta.commitDate),
    __APP_COMMIT_SHA__: JSON.stringify(gitMeta.commitSha),
  },
})
