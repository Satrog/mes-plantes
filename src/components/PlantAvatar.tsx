import type { BotanicalArtworkKey } from '../data/careGuides'
import { BotanicalLeafArtwork } from './BotanicalArtwork'

interface PlantAvatarProps {
  photoUrl: string | null
  name: string
  artwork?: BotanicalArtworkKey
  size?: number
}

export function PlantAvatar({
  photoUrl,
  name,
  artwork = 'generic',
  size = 58,
}: PlantAvatarProps) {
  return (
    <div
      className="plant-avatar"
      style={{ width: size, height: size }}
      aria-hidden={photoUrl ? undefined : true}
    >
      {photoUrl ? (
        <img src={photoUrl} alt={name} loading="lazy" />
      ) : (
        <BotanicalLeafArtwork kind={artwork} size={Math.round(size * 0.84)} />
      )}
    </div>
  )
}
