import type { User } from 'firebase/auth'
import {
  Cloud,
  CloudOff,
  Download,
  Info,
  LogOut,
  Moon,
  RefreshCw,
  Smartphone,
  Sun,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useRef, useState } from 'react'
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
import {
  parseAndValidateBackup,
  type ValidatedBackup,
} from '../utils/backup'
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
  counts: {
    plants: number
    events: number
    photos: number
    potItems: number
    repottings: number
  }
  onClose: () => void
  onSyncNow: () => Promise<void>
  onResolveCloudConflict?: (strategy: CloudConflictStrategy) => Promise<void>
  onExport: () => Promise<void>
  onConfirmImport: (backup: ValidatedBackup) => Promise<void>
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
  counts,
  onClose,
  onSyncNow,
  onResolveCloudConflict,
  onExport,
  onConfirmImport,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [pendingBackup, setPendingBackup] = useState<ValidatedBackup | null>(
    null,
  )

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

  const handleExportClick = async () => {
    setExporting(true)
    try {
      await onExport()
    } finally {
      setExporting(false)
    }
  }

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return
    setImportError(null)
    setPendingBackup(null)
    try {
      if (file.size > 15 * 1024 * 1024) {
        throw new Error(
          'Ce fichier dépasse 15 Mo et ne peut pas être importé sur cet appareil.',
        )
      }
      const text = await file.text()
      const validated = parseAndValidateBackup(text)
      setPendingBackup(validated)
    } catch (err) {
      setImportError(
        err instanceof Error
          ? err.message
          : 'Impossible de valider ce fichier de sauvegarde.',
      )
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleConfirmRestore = async () => {
    if (!pendingBackup) return
    setImporting(true)
    setImportError(null)
    try {
      await onConfirmImport(pendingBackup)
      setPendingBackup(null)
      onClose()
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Erreur lors de la restauration.',
      )
    } finally {
      setImporting(false)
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
      title="Synchro, sauvegarde & iPhone"
      onClose={() => {
        setPendingBackup(null)
        setImportError(null)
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

      {/* Local Backup & Restore Card */}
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
          <strong style={{ fontSize: 15 }}>Stockage local & sauvegarde</strong>
          <span className={`chip ${isOffline ? 'chip-due' : 'chip-green'}`}>
            {isOffline ? (
              <WifiOff size={12} aria-hidden="true" />
            ) : (
              <Wifi size={12} aria-hidden="true" />
            )}
            {isOffline ? 'Hors ligne' : 'Prêt hors ligne'}
          </span>
        </div>
        <p
          style={{
            margin: '0 0 12px',
            fontSize: 13.5,
            color: 'var(--text-secondary)',
          }}
        >
          Copie locale hors ligne sur cet appareil ({counts.plants} plante
          {counts.plants > 1 ? 's' : ''}, {counts.events} événement
          {counts.events > 1 ? 's' : ''}, {counts.photos} photo
          {counts.photos > 1 ? 's' : ''}, {counts.potItems} article
          {counts.potItems > 1 ? 's' : ''}, {counts.repottings} rempotage
          {counts.repottings > 1 ? 's' : ''}).
        </p>

        <div className="form-stack" style={{ gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            disabled={exporting}
            onClick={() => void handleExportClick()}
          >
            <Download size={16} aria-hidden="true" />
            {exporting
              ? 'Préparation de la sauvegarde…'
              : 'Exporter toutes les données (.json)'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => void handleFileSelected(e.target.files?.[0])}
          />
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} aria-hidden="true" />
            Importer une sauvegarde (.json)
          </button>
        </div>

        {importError ? (
          <div className="alert-error" style={{ marginTop: 12 }}>
            {importError}
          </div>
        ) : null}

        {pendingBackup ? (
          <div className="alert-warning" style={{ marginTop: 12 }}>
            <strong>Confirmer la restauration ?</strong>
            <p style={{ margin: '6px 0 8px' }}>
              La sauvegarde est valide et contient :{' '}
              <strong>{pendingBackup.plants.length}</strong> plantes,{' '}
              <strong>{pendingBackup.events.length}</strong> événements,{' '}
              <strong>{pendingBackup.photos.length}</strong> photos,{' '}
              <strong>{pendingBackup.potItems.length}</strong> articles et{' '}
              <strong>{pendingBackup.repottings.length}</strong> rempotages.
              <br />
              <strong>Attention :</strong> cette action remplacera toutes les
              données actuellement enregistrées
              {cloudUser ? ' (sur cet appareil et dans le cloud)' : ''}.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPendingBackup(null)}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                disabled={importing}
                onClick={() => void handleConfirmRestore()}
              >
                {importing ? 'Restauration…' : 'Remplacer et restaurer'}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* iPhone Safari Install Guide */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <Smartphone size={18} color="var(--green)" aria-hidden="true" />
          <strong style={{ fontSize: 15 }}>
            Installer « Mes plantes » sur iPhone
          </strong>
        </div>
        <ol className="guide-steps">
          <li>
            Ouvrez l’adresse HTTPS de l’application dans <strong>Safari</strong>{' '}
            sur votre iPhone.
          </li>
          <li>
            Touchez le bouton <strong>Partager</strong> (carré avec une flèche
            vers le haut en bas de l’écran).
          </li>
          <li>
            Faites défiler puis touchez{' '}
            <strong>Sur l’écran d’accueil</strong>.
          </li>
          <li>
            Validez avec <strong>Ajouter</strong>. L’app s’ouvrira en plein
            écran et fonctionnera hors ligne après le premier chargement.
          </li>
        </ol>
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
