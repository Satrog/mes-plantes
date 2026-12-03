import type { User } from 'firebase/auth'
import {
  Cloud,
  CloudOff,
  Download,
  LogOut,
  RefreshCw,
  Smartphone,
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
  type SyncState,
} from '../firebase/cloudSync'
import {
  parseAndValidateBackup,
  type ValidatedBackup,
} from '../utils/backup'
import { BottomSheet } from './BottomSheet'

interface SettingsModalProps {
  open: boolean
  isOffline: boolean
  cloudUser: User | null
  syncState: SyncState
  syncError: string | null
  counts: {
    plants: number
    events: number
    photos: number
    potItems: number
    repottings: number
  }
  onClose: () => void
  onSyncNow: () => Promise<void>
  onExport: () => Promise<void>
  onConfirmImport: (backup: ValidatedBackup) => Promise<void>
}

export function SettingsModal({
  open,
  isOffline,
  cloudUser,
  syncState,
  syncError,
  counts,
  onClose,
  onSyncNow,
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
      setAuthError('Saisissez votre e-mail et un mot de passe (6 caractères min.).')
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

  const syncChipLabel = !cloudUser
    ? 'Local uniquement'
    : isOffline
      ? 'Hors ligne (en attente)'
      : syncState === 'syncing'
        ? 'Synchronisation…'
        : syncState === 'error'
          ? 'Erreur synchro'
          : 'Synchronisé'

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
                : syncState === 'error' || isOffline
                  ? 'chip-due'
                  : 'chip-green'
            }`}
          >
            {cloudUser ? <Cloud size={12} /> : <CloudOff size={12} />}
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
              <strong>{cloudUser.email || cloudUser.displayName || 'Votre compte'}</strong>.
              Vos plantes, historiques, pots, rempotages et photos sont
              synchronisés automatiquement entre votre PC et votre iPhone tout
              en restant disponibles hors ligne.
            </p>
            {syncError ? <div className="alert-error">{syncError}</div> : null}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                disabled={syncingNow || isOffline}
                onClick={() => void handleSyncNowClick()}
              >
                <RefreshCw size={15} />
                {syncingNow ? 'Envoi…' : 'Forcer l’envoi'}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={authBusy}
                onClick={() => void handleSignOut()}
              >
                <LogOut size={15} />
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
              automatiquement vos plantes et photos entre votre PC et votre
              iPhone. Vos données locales existantes sont conservées.
            </p>

            {authError ? <div className="alert-error">{authError}</div> : null}

            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={authBusy || isOffline}
              onClick={() => void handleGoogleSignIn()}
            >
              <Cloud size={16} />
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
                autoComplete="email"
                required
              />
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe (6 caractères min.)"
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
            {isOffline ? <WifiOff size={12} /> : <Wifi size={12} />}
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
            <Download size={16} />
            {exporting
              ? 'Préparation de la sauvegarde…'
              : 'Exporter toutes les données et photos'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            id="backup-import-input"
            onChange={(e) => void handleFileSelected(e.target.files?.[0])}
          />
          <label
            htmlFor="backup-import-input"
            className="btn btn-secondary btn-block"
          >
            <Upload size={16} />
            Importer une sauvegarde (.json)
          </label>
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
          <Smartphone size={18} color="var(--green)" />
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
    </BottomSheet>
  )
}
