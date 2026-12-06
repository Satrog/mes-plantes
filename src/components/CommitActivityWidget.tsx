import {
  ChevronDown,
  ExternalLink,
  GitCommitHorizontal,
  RefreshCw,
  WifiOff,
} from 'lucide-react'
import { memo, useCallback, useEffect, useId, useRef, useState } from 'react'
import { formatCommitShortDateTime } from '../utils/dates'

interface CommitActivityWidgetProps {
  isOffline: boolean
}

interface GitHubCommitApiItem {
  sha?: string
  html_url?: string
  commit?: {
    message?: string
    author?: {
      name?: string
      date?: string
    }
    committer?: {
      name?: string
      date?: string
    }
  }
  author?: {
    login?: string
  } | null
}

const COMMIT_LIMIT = 8
const FETCH_TIMEOUT_MS = 8000

function getBuildCommits(): AppCommitEntry[] {
  if (
    Array.isArray(__APP_RECENT_COMMITS__) &&
    __APP_RECENT_COMMITS__.length > 0
  ) {
    return [...__APP_RECENT_COMMITS__]
  }
  if (__APP_COMMIT_DATE__) {
    return [
      {
        sha: __APP_COMMIT_SHA__ || 'HEAD',
        shortSha: __APP_COMMIT_SHA__ || 'local',
        author: 'Admin',
        date: __APP_COMMIT_DATE__,
        message: 'Dernière mise à jour déployée',
        url: `https://github.com/${__APP_GITHUB_REPO__}/commits/main`,
      },
    ]
  }
  return []
}

function normalizeGitHubCommits(raw: unknown): AppCommitEntry[] {
  if (!Array.isArray(raw)) return []
  const result: AppCommitEntry[] = []

  for (const item of raw as GitHubCommitApiItem[]) {
    if (!item || typeof item !== 'object' || typeof item.sha !== 'string') {
      continue
    }
    const sha = item.sha.trim()
    if (!sha) continue
    const firstLine = (item.commit?.message ?? '').split('\n')[0]?.trim()
    const author =
      item.commit?.author?.name?.trim() ||
      item.author?.login?.trim() ||
      item.commit?.committer?.name?.trim() ||
      'Admin'
    const date =
      item.commit?.committer?.date || item.commit?.author?.date || ''
    const url =
      typeof item.html_url === 'string' &&
      item.html_url.startsWith('https://github.com/')
        ? item.html_url
        : `https://github.com/${__APP_GITHUB_REPO__}/commit/${sha}`

    result.push({
      sha,
      shortSha: sha.slice(0, 7),
      author,
      date,
      message: firstLine || 'Mise à jour',
      url,
    })
  }

  return result
}

export const CommitActivityWidget = memo(function CommitActivityWidget({
  isOffline,
}: CommitActivityWidgetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [commits, setCommits] = useState<AppCommitEntry[]>(() =>
    getBuildCommits(),
  )
  const [source, setSource] = useState<'build' | 'github'>('build')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const hasFetchedOnceRef = useRef(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const panelId = useId()

  const fetchLiveCommits = useCallback(async () => {
    if (isOffline) {
      setErrorMessage(null)
      return
    }

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      FETCH_TIMEOUT_MS,
    )

    setLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch(
        `https://api.github.com/repos/${__APP_GITHUB_REPO__}/commits?per_page=${COMMIT_LIMIT}`,
        {
          headers: { Accept: 'application/vnd.github+json' },
          signal: controller.signal,
          cache: 'no-store',
        },
      )

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? 'Limite d’appels GitHub atteinte — affichage des commits de cette version.'
            : 'GitHub indisponible pour le moment — affichage des commits de cette version.',
        )
      }

      const payload: unknown = await response.json()
      const liveCommits = normalizeGitHubCommits(payload)
      if (liveCommits.length > 0) {
        setCommits(liveCommits)
        setSource('github')
      }
      hasFetchedOnceRef.current = true
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          'Délai dépassé sur GitHub — affichage des commits de cette version.',
        )
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'GitHub indisponible — affichage des commits de cette version.',
        )
      }
    } finally {
      window.clearTimeout(timeoutId)
      setLoading(false)
    }
  }, [isOffline])

  useEffect(() => {
    if (isOpen && !isOffline && !hasFetchedOnceRef.current) {
      void fetchLiveCommits()
    }
  }, [isOpen, isOffline, fetchLiveCommits])

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const latestCommit = commits[0] ?? null
  const deployedShortSha = __APP_COMMIT_SHA__
  const latestDateLabel = latestCommit?.date
    ? formatCommitShortDateTime(latestCommit.date)
    : formatCommitShortDateTime(__APP_COMMIT_DATE__)

  const hasNewerOnGitHub =
    source === 'github' &&
    Boolean(deployedShortSha) &&
    Boolean(latestCommit?.shortSha) &&
    latestCommit.shortSha !== deployedShortSha

  if (!latestCommit && !latestDateLabel) {
    return null
  }

  return (
    <footer className="commit-widget" aria-label="Suivi des derniers commits">
      <button
        type="button"
        className={`commit-widget-toggle ${isOpen ? 'open' : ''}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="commit-widget-toggle-main">
          <GitCommitHorizontal
            size={15}
            className="commit-widget-icon"
            aria-hidden="true"
          />
          <span className="commit-widget-summary">
            Dernier commit : {latestDateLabel}
            {latestCommit?.shortSha ? ` (${latestCommit.shortSha})` : ''}
          </span>
        </span>
        <span className="commit-widget-toggle-right">
          {hasNewerOnGitHub ? (
            <span
              className="commit-new-dot"
              title="Nouvelle mise à jour disponible sur GitHub"
            >
              Nouveau
            </span>
          ) : null}
          <ChevronDown
            size={15}
            className={`commit-widget-chevron ${isOpen ? 'rotated' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {isOpen ? (
        <div id={panelId} className="commit-widget-panel">
          <div className="commit-widget-toolbar">
            <div className="commit-widget-heading">
              <span className="commit-widget-title">Mises à jour admin</span>
              <span
                className={`commit-source-badge ${source === 'github' && !isOffline ? 'live' : 'local'}`}
              >
                {isOffline ? (
                  <>
                    <WifiOff size={11} aria-hidden="true" />
                    Hors ligne
                  </>
                ) : source === 'github' ? (
                  'En direct · GitHub'
                ) : (
                  'Version embarquée'
                )}
              </span>
            </div>

            <div className="commit-widget-actions">
              <button
                type="button"
                className="commit-action-btn"
                onClick={() => void fetchLiveCommits()}
                disabled={isOffline || loading}
                aria-label="Actualiser les derniers commits depuis GitHub"
                title={
                  isOffline
                    ? 'Actualisation indisponible hors ligne'
                    : 'Actualiser depuis GitHub'
                }
              >
                <RefreshCw
                  size={13}
                  className={loading ? 'commit-spin' : undefined}
                  aria-hidden="true"
                />
                <span>{loading ? 'Chargement…' : 'Actualiser'}</span>
              </button>

              <a
                className="commit-action-link"
                href={`https://github.com/${__APP_GITHUB_REPO__}/commits/main`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>GitHub</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </div>

          {hasNewerOnGitHub ? (
            <div className="commit-update-banner" role="status">
              <span>
                Une mise à jour plus récente existe sur GitHub (version ouverte :{' '}
                <code>{deployedShortSha}</code>).
              </span>
              <button
                type="button"
                className="commit-reload-btn"
                onClick={() => window.location.reload()}
              >
                Recharger
              </button>
            </div>
          ) : null}

          {isOffline ? (
            <p className="commit-widget-note">
              Mode hors ligne : affichage des commits enregistrés dans cette
              version.
            </p>
          ) : errorMessage ? (
            <p className="commit-widget-note">{errorMessage}</p>
          ) : null}

          <ol className="commit-list">
            {commits.map((commit, index) => {
              const isDeployed =
                Boolean(deployedShortSha) &&
                commit.shortSha === deployedShortSha
              const formattedDate = commit.date
                ? formatCommitShortDateTime(commit.date)
                : ''
              return (
                <li key={commit.sha} className="commit-item">
                  <span
                    className={`commit-dot ${index === 0 ? 'latest' : ''}`}
                    aria-hidden="true"
                  />
                  <div className="commit-item-body">
                    <p className="commit-item-message">{commit.message}</p>
                    <div className="commit-item-meta">
                      <span className="commit-item-author">{commit.author}</span>
                      {formattedDate ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <time dateTime={commit.date}>{formattedDate}</time>
                        </>
                      ) : null}
                      <span aria-hidden="true">·</span>
                      <a
                        className="commit-sha-link"
                        href={commit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Voir le commit ${commit.shortSha} sur GitHub`}
                      >
                        {commit.shortSha}
                      </a>
                      {isDeployed ? (
                        <span className="commit-current-tag">Actuel</span>
                      ) : null}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      ) : null}
    </footer>
  )
})
