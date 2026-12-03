/**
 * Compresses an uploaded image file to a mobile- and Firestore-friendly JPEG Blob
 * (max 760px on the longest side, kept comfortably under ~350 KB) so iPhone photos
 * stay crisp in IndexedDB and sync quickly across devices via Firestore.
 */
export async function preparePhotoBlob(file: File): Promise<{
  blob: Blob
  mimeType: string
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Le fichier sélectionné n’est pas une image.')
  }

  if (file.type === 'image/svg+xml' || file.size < 90_000) {
    return { blob: file, mimeType: file.type || 'image/jpeg' }
  }

  try {
    const imgUrl = URL.createObjectURL(file)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error('Impossible de lire cette image.'))
        el.src = imgUrl
      })

      const encodeAt = async (maxDim: number, quality: number) => {
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width)
            width = maxDim
          } else {
            width = Math.round((width * maxDim) / height)
            height = maxDim
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, width)
        canvas.height = Math.max(1, height)
        const ctx = canvas.getContext('2d')
        if (!ctx) return null
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        return new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', quality),
        )
      }

      let compressed = await encodeAt(760, 0.8)
      if (compressed && compressed.size > 480_000) {
        compressed = await encodeAt(580, 0.7)
      }

      if (compressed && compressed.size > 0) {
        return { blob: compressed, mimeType: 'image/jpeg' }
      }
      return { blob: file, mimeType: file.type }
    } finally {
      URL.revokeObjectURL(imgUrl)
    }
  } catch {
    return { blob: file, mimeType: file.type || 'image/jpeg' }
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Échec de conversion de la photo.'))
      }
    }
    reader.onerror = () => reject(new Error('Erreur de lecture de la photo.'))
    reader.readAsDataURL(blob)
  })
}

export function dataUrlToBlob(dataUrl: string): { blob: Blob; mimeType: string } {
  const match = /^data:([^;,]+);base64,(.+)$/.exec(dataUrl)
  if (!match) {
    throw new Error('Format de photo encodée invalide dans la sauvegarde.')
  }
  const mimeType = match[1]
  const base64 = match[2]
  const binary = atob(base64)
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return { blob: new Blob([bytes], { type: mimeType }), mimeType }
}
