export const MAX_PHOTO_BYTES = 600_000
export const ALLOWED_DIRECT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])
export const ALLOWED_RASTER_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])

export function normalizeMimeType(raw: string): string {
  return raw.toLowerCase().split(';')[0].trim()
}

function isSvgMimeType(mime: string): boolean {
  return mime === 'image/svg+xml' || mime.includes('svg')
}

/**
 * Compresses an uploaded image file to a mobile- and Firestore-friendly JPEG Blob
 * (max 760px on the longest side, kept under 600 KB) so photos stay crisp in
 * IndexedDB and never exceed Firestore's document size limit.
 */
export async function preparePhotoBlob(file: File): Promise<{
  blob: Blob
  mimeType: string
}> {
  const mime = normalizeMimeType(file.type || '')
  if (!mime || !mime.startsWith('image/')) {
    throw new Error('Le fichier sélectionné n’est pas une image.')
  }

  if (isSvgMimeType(mime)) {
    throw new Error(
      'Les images SVG ne sont pas autorisées pour des raisons de sécurité. Utilisez une photo JPEG, PNG ou WebP.',
    )
  }

  if (ALLOWED_DIRECT_MIME_TYPES.has(mime) && file.size > 0 && file.size < 90_000) {
    return { blob: file, mimeType: mime }
  }

  const imgUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () =>
        reject(new Error('Impossible de décoder cette image.'))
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
      if (!ctx) {
        throw new Error('Impossible de traiter cette image sur cet appareil.')
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      return new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality),
      )
    }

    let compressed = await encodeAt(760, 0.8)
    if (!compressed || compressed.size > 380_000) {
      compressed = await encodeAt(580, 0.7)
    }
    if (!compressed || compressed.size > 480_000) {
      compressed = await encodeAt(480, 0.6)
    }

    if (!compressed || compressed.size === 0) {
      throw new Error('Impossible de compresser cette photo.')
    }

    if (compressed.size > MAX_PHOTO_BYTES) {
      throw new Error(
        'La photo reste trop volumineuse après compression (max 600 Ko).',
      )
    }

    return { blob: compressed, mimeType: 'image/jpeg' }
  } finally {
    URL.revokeObjectURL(imgUrl)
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
  const mimeType = normalizeMimeType(match[1])
  if (isSvgMimeType(mimeType)) {
    throw new Error(
      'Type de photo non autorisé dans la sauvegarde (SVG interdit).',
    )
  }
  if (!ALLOWED_RASTER_MIME_TYPES.has(mimeType)) {
    throw new Error(
      'Type de photo non autorisé dans la sauvegarde (format non pris en charge).',
    )
  }

  const base64 = match[2]
  let binary: string
  try {
    binary = atob(base64)
  } catch {
    throw new Error('Données base64 de la photo invalides dans la sauvegarde.')
  }

  const len = binary.length
  if (len === 0) {
    throw new Error('Données photo vides dans la sauvegarde.')
  }
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return { blob: new Blob([bytes], { type: mimeType }), mimeType }
}
