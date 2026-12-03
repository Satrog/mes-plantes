import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  MAX_PHOTO_BYTES,
  dataUrlToBlob,
  preparePhotoBlob,
} from '../../src/utils/photos'

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

describe('photo utilities security and compression', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('rejects non-image files and SVG uploads including parameter/case variants', async () => {
    const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' })
    await expect(preparePhotoBlob(textFile)).rejects.toThrow(/image/i)

    const svgFile = new File(['<svg></svg>'], 'icon.svg', {
      type: 'image/svg+xml',
    })
    await expect(preparePhotoBlob(svgFile)).rejects.toThrow(/SVG/i)

    const svgUpper = new File(['<svg></svg>'], 'icon.svg', {
      type: 'IMAGE/SVG+XML;charset=utf-8',
    })
    await expect(preparePhotoBlob(svgUpper)).rejects.toThrow(/SVG/i)
  })

  it('fast-paths small allowed raster images under 90 KB', async () => {
    const bytes = new Uint8Array(1024)
    const jpegFile = new File([bytes], 'leaf.jpg', { type: 'image/jpeg' })
    const result = await preparePhotoBlob(jpegFile)
    expect(result.mimeType).toBe('image/jpeg')
    expect(result.blob).toBe(jpegFile)
  })

  it('throws a clear French error instead of returning raw oversized file when decoding fails or exceeds 600 KB', async () => {
    const bigBytes = new Uint8Array(MAX_PHOTO_BYTES + 100_000)
    const bigFile = new File([bigBytes], 'big.png', { type: 'image/png' })

    const createObjSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:mock-url')
    const revokeSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {})

    // Simulate Image decode failure in jsdom
    class FailingImage {
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_value: string) {
        queueMicrotask(() => this.onerror?.())
      }
    }
    vi.stubGlobal('Image', FailingImage)

    await expect(preparePhotoBlob(bigFile)).rejects.toThrow(
      'Impossible de décoder cette image.',
    )
    expect(createObjSpy).toHaveBeenCalled()
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-url')
  })

  it('throws when compressed output remains above MAX_PHOTO_BYTES', async () => {
    const bigBytes = new Uint8Array(MAX_PHOTO_BYTES + 50_000)
    const bigFile = new File([bigBytes], 'huge.jpg', { type: 'image/jpeg' })

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-huge')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    class LoadedImage {
      width = 2000
      height = 1500
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_value: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', LoadedImage)

    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
      toBlob: (cb: (b: Blob | null) => void) => {
        cb(new Blob([new Uint8Array(MAX_PHOTO_BYTES + 1)], { type: 'image/jpeg' }))
      },
    }
    const origCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        return mockCanvas as unknown as HTMLCanvasElement
      }
      return origCreateElement(tagName)
    })

    await expect(preparePhotoBlob(bigFile)).rejects.toThrow(/600 Ko/)
  })

  it('decodes valid raster dataUrls and blocks SVG, unsupported MIME, whitespace-only, or invalid base64', () => {
    const decoded = dataUrlToBlob(`data:image/png;base64,${TINY_PNG_BASE64}`)
    expect(decoded.mimeType).toBe('image/png')
    expect(decoded.blob.size).toBeGreaterThan(0)

    const svgDataUrl = `data:image/svg+xml;base64,${btoa('<svg/>')}`
    expect(() => dataUrlToBlob(svgDataUrl)).toThrow(/SVG/i)
    expect(() => dataUrlToBlob('data:image/bmp;base64,Qk0=')).toThrow(
      /non autorisé/i,
    )
    expect(() => dataUrlToBlob('data:image/jpeg;base64,    ')).toThrow(
      /vides/i,
    )
    expect(() => dataUrlToBlob('not-a-data-url')).toThrow()
    expect(() => dataUrlToBlob('data:image/png;base64,!!!invalid!!!')).toThrow()
  })
})
