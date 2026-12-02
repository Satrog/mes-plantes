import { Download, Smartphone, Upload, Wifi, WifiOff } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  parseAndValidateBackup,
  type ValidatedBackup,
} from '../utils/backup'
import { BottomSheet } from './BottomSheet'

interface SettingsModalProps {
  open: boolean
  isOffline: boolean
  counts: {
    plants: number
    events: number
    photos: number
    potItems: number
    repottings: number
  }
  onClose: () => void
  onExport: () => Promise<void>
  onConfirmImport: (backup: ValidatedBackup) => Promise<void>
}

export function SettingsModal({
  open,
  isOffline,
  counts,
  onClose,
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

  return (
    <BottomSheet
      open={open}
      title="Sauvegarde & iPhone"
      onClose={() => {
        setPendingBackup(null)
        setImportError(null)
        onClose()
      }}
    >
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
          <strong style={{ fontSize: 15 }}>Stockage local (IndexedDB)</strong>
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
          Vos données et photos restent uniquement sur votre appareil ({counts.plants}{' '}
          plante{counts.plants > 1 ? 's' : ''}, {counts.events} événement
          {counts.events > 1 ? 's' : ''}, {counts.photos} photo
          {counts.photos > 1 ? 's' : ''}, {counts.potItems} article
          {counts.potItems > 1 ? 's' : ''}, {counts.repottings} rempotage
          {counts.repottings > 1 ? 's' : ''}).
        </p>

        <div className="form-stack" style={{ gap: 10 }}>
          <button
            type="button"
            className="btn btn-primary btn-block"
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
              données actuellement enregistrées sur cet appareil.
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
