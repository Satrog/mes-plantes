import type { User } from 'firebase/auth'
import {
  Cloud,
  CloudOff,
  Info,
  LogOut,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react'
import { useState } from 'react'
import {
  formatFirebaseAuthError,
  signInWithEmail,
  signInWithGoogle,
  signOutCloud,
  signUpWithEmail,
  type CloudConflictStrategy,
  type CloudConflictSummary,
  type CloudInitStatus,
  type SyncState,
} from '../firebase/cloudSync'
import type { ThemeMode } from '../hooks/useTheme'
import type { ValidatedBackup } from '../utils/backup'
import { formatCommitShortDateTime } from '../utils/dates'
import { BottomSheet } from './BottomSheet'

interface SettingsModalProps {
  open: boolean
  theme?: ThemeMode
  onSetTheme?: (theme: ThemeMode) => void
  isOffline: boolean
  cloudUser: User | null
  syncState: SyncState
  syncError: string | null
  cloudInitStatus?: CloudInitStatus | null
  conflictSummary?: CloudConflictSummary | null
  resolvingConflict?: boolean
  counts?: {
    plants: number
    events: number
    photos: number
    potItems: number
    repottings: number
  }
  onClose: () => void
  onSyncNow: () => Promise<void>
  onResolveCloudConflict?: (strategy: CloudConflictStrategy) => Promise<void>
  onExport?: () => Promise<void>
  onConfirmImport?: (backup: ValidatedBackup) => Promise<void>
}

export function SettingsModal({
  open,
  theme = 'dark',
  onSetTheme,
  isOffline,
  cloudUser,
  syncState,
  syncError,
  cloudInitStatus = null,
  conflictSummary = null,
  resolvingConflict = false,
  onClose,
  onSyncNow,
  onResolveCloudConflict,
}: SettingsModalProps) {
  // Cloud auth UI state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [syncingNow, setSyncingNow] = useState(false)

  const handleGoogleSignIn = async () => {
    setAuthError(null)
    setAuthBusy(true)
    try {
      await signInWithGoogle()
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err))
    } finally {
      setAuthBusy(false)
    }
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || password.length < 6) {
      setAuthError(
        'Saisissez votre e-mail et un mot de passe (6 caractères min.).',
      )
      return
    }
    setAuthError(null)
    setAuthBusy(true)
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(email, password)
      } else {
        await signInWithEmail(email, password)
      }
      setPassword('')
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err))
    } finally {
      setAuthBusy(false)
    }
  }

  const handleSignOut = async () => {
    setAuthError(null)
    setAuthBusy(true)
    try {
      await signOutCloud()
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err))
    } finally {
      setAuthBusy(false)
    }
  }

  const handleSyncNowClick = async () => {
    setSyncingNow(true)
    try {
      await onSyncNow()
    } finally {
      setSyncingNow(false)
    }
  }

  const isConflict = cloudInitStatus === 'conflict'
  const syncChipLabel = !cloudUser
    ? 'Local uniquement'
    : isOffline
      ? 'Hors ligne (en attente)'
      : isConflict
        ? 'Conflit à résoudre'
        : syncState === 'syncing'
          ? 'Synchronisation…'
          : syncState === 'error'
            ? 'Erreur synchro'
            : 'Synchronisé'

  const commitDateRaw =
    typeof __APP_COMMIT_DATE__ !== 'undefined' ? __APP_COMMIT_DATE__ : ''
  const commitSha =
    typeof __APP_COMMIT_SHA__ !== 'undefined' ? __APP_COMMIT_SHA__ : ''
  const commitDateLabel = commitDateRaw
    ? formatCommitShortDateTime(commitDateRaw)
    : ''

  return (
    <BottomSheet
      open={open}
      title="Paramètres"
      onClose={() => {
        setAuthError(null)
        onClose()
      }}
    >
      {/* Appearance Card */}
      {onSetTheme ? (
        <div className="card" style={{ marginBottom: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <strong style={{ fontSize: 15 }}>Apparence</strong>
            <span className="chip chip-green">
              {theme === 'dark' ? 'Serre de nuit' : 'Herbier clair'}
            </span>
          </div>
          <div
            className="theme-switcher-grid"
            role="group"
            aria-label="Choisir l’apparence de l’application"
          >
            <button
              type="button"
              className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={theme === 'dark'}
              onClick={() => onSetTheme('dark')}
            >
              <Moon size={16} aria-hidden="true" />
              Serre de nuit
            </button>
            <button
              type="button"
              className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={theme === 'light'}
              onClick={() => onSetTheme('light')}
            >
              <Sun size={16} aria-hidden="true" />
              Herbier clair
            </button>
          </div>
        </div>
      ) : null}

      {/* Cloud Sync Card */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <strong style={{ fontSize: 15 }}>Synchro cloud (PC ↔ iPhone)</strong>
          <span
            className={`chip ${
              !cloudUser
                ? ''
                : isConflict || syncState === 'error' || isOffline
                  ? 'chip-due'
                  : 'chip-green'
            }`}
          >
            {cloudUser ? (
              <Cloud size={12} aria-hidden="true" />
            ) : (
              <CloudOff size={12} aria-hidden="true" />
            )}
            {syncChipLabel}
          </span>
        </div>

        {cloudUser ? (
          <div className="form-stack" style={{ gap: 10 }}>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                color: 'var(--text-secondary)',
              }}
            >
              Connecté en tant que{' '}
              <strong>
                {cloudUser.email || cloudUser.displayName || 'Votre compte'}
              </strong>
              . Vos plantes, historiques, pots et rempotages sont synchronisés
              automatiquement entre votre PC et votre iPhone tout en restant
              disponibles hors ligne.
            </p>

            {isConflict && conflictSummary && onResolveCloudConflict ? (
              <div
                className="alert-warning"
                role="region"
                aria-labelledby="settings-cloud-conflict-title"
              >
                <strong id="settings-cloud-conflict-title">
                  Données locales et cloud différentes
                </strong>
                <p style={{ margin: '6px 0 10px' }}>
                  Cet appareil contient{' '}
                  <strong>{conflictSummary.localCount}</strong> plante(s)
                  {conflictSummary.localPlantNames.length > 0
                    ? ` (${conflictSummary.localPlantNames.slice(0, 3).join(', ')})`
                    : ''}{' '}
                  et votre compte cloud en contient{' '}
                  <strong>{conflictSummary.cloudCount}</strong>
                  {conflictSummary.cloudPlantNames.length > 0
                    ? ` (${conflictSummary.cloudPlantNames.slice(0, 3).join(', ')})`
                    : ''}
                  . Choisissez comment synchroniser sans perte :
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={resolvingConflict}
                    onClick={() => void onResolveCloudConflict('merge')}
                  >
                    Fusionner (recommandé)
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={resolvingConflict}
                    onClick={() => void onResolveCloudConflict('use_cloud')}
                  >
                    Garder le Cloud
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={resolvingConflict}
                    onClick={() => void onResolveCloudConflict('use_local')}
                  >
                    Garder mes données locales
                  </button>
                </div>
              </div>
            ) : null}

            {syncError ? <div className="alert-error">{syncError}</div> : null}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                disabled={syncingNow || isOffline || isConflict}
                onClick={() => void handleSyncNowClick()}
              >
                <RefreshCw size={15} aria-hidden="true" />
                {syncingNow ? 'Envoi…' : 'Forcer l’envoi'}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={authBusy}
                onClick={() => void handleSignOut()}
              >
                <LogOut size={15} aria-hidden="true" />
                Déconnexion
              </button>
            </div>
          </div>
        ) : (
          <div className="form-stack" style={{ gap: 10 }}>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                color: 'var(--text-secondary)',
              }}
            >
              Connectez votre compte personnel Firebase pour synchroniser
              automatiquement vos plantes entre votre PC et votre iPhone. Vos
              données locales existantes sont conservées.
            </p>

            {authError ? <div className="alert-error">{authError}</div> : null}

            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={authBusy || isOffline}
              onClick={() => void handleGoogleSignIn()}
            >
              <Cloud size={16} aria-hidden="true" />
              {authBusy ? 'Connexion…' : 'Continuer avec Google'}
            </button>

            <div
              style={{
                textAlign: 'center',
                fontSize: 12,
                color: 'var(--text-muted)',
              }}
            >
              ou par e-mail et mot de passe (idéal en mode icône iPhone)
            </div>

            <div className="segmented">
              <button
                type="button"
                className={`segmented-btn ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => setAuthMode('login')}
              >
                Se connecter
              </button>
              <button
                type="button"
                className={`segmented-btn ${authMode === 'signup' ? 'active' : ''}`}
                onClick={() => setAuthMode('signup')}
              >
                Créer mon compte
              </button>
            </div>

            <form
              className="form-stack"
              style={{ gap: 8 }}
              onSubmit={(e) => void handleEmailAuth(e)}
            >
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Adresse e-mail"
                aria-label="Adresse e-mail"
                autoComplete="email"
                required
              />
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe (6 caractères min.)"
                aria-label="Mot de passe"
                autoComplete={
                  authMode === 'signup' ? 'new-password' : 'current-password'
                }
                minLength={6}
                required
              />
              <button
                type="submit"
                className="btn btn-secondary btn-block"
                disabled={authBusy || isOffline}
              >
                {authMode === 'signup'
                  ? 'Créer et activer la synchro'
                  : 'Se connecter et synchroniser'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* About / Build Metadata */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 6,
          }}
        >
          <Info size={17} color="var(--green)" aria-hidden="true" />
          <strong style={{ fontSize: 15 }}>À propos</strong>
        </div>
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
          }}
        >
          Mes plantes — Herbier personnel hors ligne &amp; suivi d’arrosage.
          {commitDateLabel || commitSha ? (
            <>
              <br />
              Dernier commit :{' '}
              {commitDateLabel || 'Build locale'}
              {commitSha ? ` (${commitSha})` : ''}
            </>
          ) : null}
        </p>
      </div>
    </BottomSheet>
  )
}
