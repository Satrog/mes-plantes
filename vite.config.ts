import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const GITHUB_REPO = 'Satrog/mes-plantes'

interface BuildCommitEntry {
  sha: string
  shortSha: string
  author: string
  date: string
  message: string
  url: string
}

function readGitMetadata(): {
  commitDate: string
  commitSha: string
  recentCommits: BuildCommitEntry[]
} {
  let commitDate = ''
  let commitSha = (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7)
  let recentCommits: BuildCommitEntry[] = []

  try {
    const rawLog = execSync(
      'git log -n 8 --format=%H%x1f%h%x1f%an%x1f%cI%x1f%s%x1e',
      {
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    )
    recentCommits = rawLog
      .split('\x1e')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const [sha = '', shortSha = '', author = '', date = '', message = ''] =
          entry.split('\x1f')
        const cleanSha = sha.trim()
        const cleanShort = (shortSha || cleanSha.slice(0, 7)).trim()
        return {
          sha: cleanSha || cleanShort,
          shortSha: cleanShort,
          author: author.trim() || 'Admin',
          date: date.trim(),
          message: message.trim() || 'Mise à jour',
          url: cleanSha
            ? `https://github.com/${GITHUB_REPO}/commit/${cleanSha}`
            : `https://github.com/${GITHUB_REPO}/commits/main`,
        }
      })
      .filter((item) => Boolean(item.shortSha))
  } catch {
    // Fallback below if git is unavailable
  }

  if (recentCommits.length > 0) {
    commitDate = recentCommits[0].date
    if (!commitSha) {
      commitSha = recentCommits[0].shortSha
    }
  } else {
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

    if (commitSha) {
      const fullSha = process.env.VERCEL_GIT_COMMIT_SHA ?? commitSha
      const fallbackMessage =
        (process.env.VERCEL_GIT_COMMIT_MESSAGE ?? '').split('\n')[0]?.trim() ||
        'Dernière mise à jour déployée'
      const fallbackAuthor =
        (process.env.VERCEL_GIT_COMMIT_AUTHOR_NAME ?? '').trim() || 'Admin'
      recentCommits = [
        {
          sha: fullSha,
          shortSha: commitSha,
          author: fallbackAuthor,
          date: commitDate,
          message: fallbackMessage,
          url: `https://github.com/${GITHUB_REPO}/commit/${fullSha}`,
        },
      ]
    }
  }

  if (!commitDate) {
    commitDate = new Date().toISOString()
  }

  return { commitDate, commitSha, recentCommits }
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
            .match('./index.html', { ignoreVary: true })
            .then((r) => r || caches.match('./', { ignoreVary: true }))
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
    caches.match(request, { ignoreVary: true }).then((cached) => {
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
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'firebase-core',
              test: /node_modules[\\/]@firebase[\\/](app|util|component|logger|webchannel-wrapper)[\\/]/,
              priority: 50,
            },
            {
              name: 'firebase-firestore',
              test: /node_modules[\\/](@firebase[\\/]firestore|firebase[\\/]firestore)/,
              priority: 40,
            },
            {
              name: 'firebase-auth',
              test: /node_modules[\\/](@firebase[\\/]auth|firebase[\\/]auth)/,
              priority: 35,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
            {
              name: 'icons-vendor',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  define: {
    __APP_COMMIT_DATE__: JSON.stringify(gitMeta.commitDate),
    __APP_COMMIT_SHA__: JSON.stringify(gitMeta.commitSha),
    __APP_RECENT_COMMITS__: JSON.stringify(gitMeta.recentCommits),
    __APP_GITHUB_REPO__: JSON.stringify(GITHUB_REPO),
  },
})
