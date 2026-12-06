import { memo, useState } from 'react'
import type { BotanicalArtworkKey } from '../data/careGuides'
import { BotanicalLeafArtwork } from './BotanicalArtwork'

interface PlantAvatarProps {
  photoUrl: string | null
  name: string
  artwork?: BotanicalArtworkKey
  size?: number
}

export const PlantAvatar = memo(function PlantAvatar({
  photoUrl,
  name,
  artwork = 'generic',
  size = 58,
}: PlantAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const activePhotoUrl = photoUrl && failedUrl !== photoUrl ? photoUrl : null

  return (
    <div
      className="plant-avatar"
      style={{ width: size, height: size }}
      aria-hidden={activePhotoUrl ? undefined : true}
    >
      {activePhotoUrl ? (
        <img
          src={activePhotoUrl}
          alt={name}
          loading="lazy"
          onError={() => setFailedUrl(activePhotoUrl)}
        />
      ) : (
        <BotanicalLeafArtwork kind={artwork} size={Math.round(size * 0.84)} />
      )}
    </div>
  )
})
