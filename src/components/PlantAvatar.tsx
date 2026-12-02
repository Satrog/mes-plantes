interface PlantAvatarProps {
  photoUrl: string | null
  name: string
  size?: number
}

export function PlantAvatar({ photoUrl, name, size = 58 }: PlantAvatarProps) {
  return (
    <div
      className="plant-avatar"
      style={{ width: size, height: size }}
      aria-hidden={photoUrl ? undefined : true}
    >
      {photoUrl ? (
        <img src={photoUrl} alt={name} loading="lazy" />
      ) : (
        <svg
          width={Math.round(size * 0.62)}
          height={Math.round(size * 0.62)}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M32 46V26"
            stroke="#1F4E3D"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M32 32C23 32 16 24.5 17 14C26.5 13.5 33.5 21 32 32Z"
            fill="#5C8D77"
          />
          <path
            d="M32 27C41.5 26.5 48.5 18.5 47 9C37.5 9.5 30.5 17.5 32 27Z"
            fill="#1F4E3D"
          />
          <path d="M21 44H43L40 54H24L21 44Z" fill="#C98A5F" />
        </svg>
      )}
    </div>
  )
}
