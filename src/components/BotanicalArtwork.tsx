import type { BotanicalArtworkKey } from '../data/careGuides'

interface LeafArtworkProps {
  kind: BotanicalArtworkKey
  size?: number
}

/**
 * Original bespoke botanical leaf silhouettes inspired by editorial herbarium cards,
 * rendered cleanly in SVG so every plant is instantly recognizable before a photo is added.
 */
export function BotanicalLeafArtwork({ kind, size = 64 }: LeafArtworkProps) {
  switch (kind) {
    case 'zz':
      // Zamioculcas: glossy vertical stem with paired fleshy pointed leaflets
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M40 70C40 50 40 30 40 12"
            stroke="#1F4E3D"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Top tip leaflet */}
          <path
            d="M40 6C45 12 45 20 40 24C35 20 35 12 40 6Z"
            fill="#2B6A52"
          />
          {/* Left leaflets */}
          <path
            d="M39 27C28 24 20 19 19 12C28 13 35 19 39 27Z"
            fill="#1F4E3D"
          />
          <path
            d="M39 42C26 39 17 33 16 25C26 26 34 33 39 42Z"
            fill="#27614B"
          />
          <path
            d="M39 57C27 54 19 48 19 40C28 41 35 48 39 57Z"
            fill="#1F4E3D"
          />
          {/* Right leaflets */}
          <path
            d="M41 27C52 24 60 19 61 12C52 13 45 19 41 27Z"
            fill="#327A5F"
          />
          <path
            d="M41 42C54 39 63 33 64 25C54 26 46 33 41 42Z"
            fill="#1F4E3D"
          />
          <path
            d="M41 57C53 54 61 48 61 40C52 41 45 48 41 57Z"
            fill="#2B6A52"
          />
          {/* Subtle specular shine */}
          <path
            d="M48 33C52 31 55 29 57 27"
            stroke="#A8D5BE"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M23 31C26 33 29 35 32 37"
            stroke="#94C9AE"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'maranta':
      // Maranta 'Lemon Lime': oval dark emerald leaf with neon chartreuse fishbone ribs
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M40 73V60"
            stroke="#2D5A44"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M40 10C56 14 64 31 61 47C58 58 49 65 40 65C31 65 22 58 19 47C16 31 24 14 40 10Z"
            fill="#1E523D"
          />
          {/* Inner lighter olive center band */}
          <path
            d="M40 16C48 21 51 35 49 48C47 56 44 60 40 60C36 60 33 56 31 48C29 35 32 21 40 16Z"
            fill="#3B7A57"
          />
          {/* Lemon-lime central midrib & herringbone veins */}
          <path
            d="M40 14V62"
            stroke="#C9E96B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M40 24C34 25 28 28 24 33M40 24C46 25 52 28 56 33M40 35C33 36 26 40 22 46M40 35C47 36 54 40 58 46M40 47C34 48 29 51 26 55M40 47C46 48 51 51 54 55"
            stroke="#C9E96B"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'kalanchoe':
      // Kalanchoé blanc: scalloped succulent leaves topped with crisp white 4-petal blossoms
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Scalloped lower succulent leaves */}
          <path
            d="M40 64C27 65 15 58 14 47C14 39 24 36 33 41C37 44 39 52 40 64Z"
            fill="#2B664E"
          />
          <path
            d="M40 64C53 65 65 58 66 47C66 39 56 36 47 41C43 44 41 52 40 64Z"
            fill="#1F4E3D"
          />
          <path
            d="M40 62C33 54 30 43 34 34C38 30 42 30 46 34C50 43 47 54 40 62Z"
            fill="#3B7C60"
          />
          {/* Flower stems */}
          <path
            d="M40 42V26M34 38L28 27M46 38L52 28"
            stroke="#1F4E3D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Crisp white 4-petal Kalanchoe blossoms */}
          {[
            { cx: 40, cy: 20, r: 5.2 },
            { cx: 27, cy: 26, r: 4.4 },
            { cx: 53, cy: 27, r: 4.4 },
            { cx: 34, cy: 14, r: 3.6 },
            { cx: 47, cy: 15, r: 3.6 },
          ].map((f, idx) => (
            <g key={idx}>
              <circle cx={f.cx} cy={f.cy - f.r * 0.65} r={f.r * 0.62} fill="#FFFDF9" stroke="#D5DEC8" strokeWidth="0.9" />
              <circle cx={f.cx} cy={f.cy + f.r * 0.65} r={f.r * 0.62} fill="#FFFDF9" stroke="#D5DEC8" strokeWidth="0.9" />
              <circle cx={f.cx - f.r * 0.65} cy={f.cy} r={f.r * 0.62} fill="#FFFDF9" stroke="#D5DEC8" strokeWidth="0.9" />
              <circle cx={f.cx + f.r * 0.65} cy={f.cy} r={f.r * 0.62} fill="#FFFDF9" stroke="#D5DEC8" strokeWidth="0.9" />
              <circle cx={f.cx} cy={f.cy} r={f.r * 0.36} fill="#E4B853" />
            </g>
          ))}
        </svg>
      )

    case 'anthurium':
      // Anthurium crystallinum: deep velvet heart-shaped leaf with luminous crystal-silver veins
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M40 24C34 11 16 12 15 29C14 48 31 61 40 71C49 61 66 48 65 29C64 12 46 11 40 24Z"
            fill="#163C2E"
          />
          {/* Crystal silver radiating veins */}
          <path
            d="M40 26V67"
            stroke="#DCEBE4"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M40 27C32 23 23 25 20 34M40 27C48 23 57 25 60 34"
            stroke="#DCEBE4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M40 37C31 37 24 41 21 47M40 37C49 37 56 41 59 47"
            stroke="#CFE4DA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M40 49C33 50 29 53 27 57M40 49C47 50 51 53 53 57"
            stroke="#BFD9CD"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="40" cy="26" r="2.2" fill="#E8F3EE" />
        </svg>
      )

    case 'philodendron':
      // Philodendron 'Brasil': heart-shaped leaf with vibrant lime-green central variegation
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M40 20C33 10 17 13 17 30C17 48 32 61 40 70C48 61 63 48 63 30C63 13 47 10 40 20Z"
            fill="#1E553F"
          />
          {/* Signature 'Brasil' bright lime variegated flame down the center */}
          <path
            d="M40 23C36 22 30 27 31 38C32 49 37 59 40 66C44 58 49 48 48 36C47 26 44 22 40 23Z"
            fill="#A6D959"
          />
          {/* Subtle yellow-chartreuse inner highlight */}
          <path
            d="M40 27C38 30 36 39 38 49C39 55 40 60 40 62C42 56 44 47 43 38C42 31 41 28 40 27Z"
            fill="#D8EE7C"
          />
          <path
            d="M40 16V66"
            stroke="#2B684E"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      )

    case 'generic':
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M40 62V30"
            stroke="#1F4E3D"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M40 39C28 39 19 30 20 17C32 16 41 25 40 39Z"
            fill="#568A73"
          />
          <path
            d="M40 33C52 32 61 23 59 11C47 12 38 21 40 33Z"
            fill="#1F4E3D"
          />
          <path d="M26 58H54L50 70H30L26 58Z" fill="#C98A5F" />
        </svg>
      )
  }
}

interface CareSpotProps {
  kind: 'exposition' | 'arrosage' | 'rempotage' | 'engrais'
}

/**
 * Playful flat-line editorial spot illustrations for the 4 care guide blocks
 * (Exposition, Arrosage, Rempotage, Engrais).
 */
export function CareSpotIllustration({ kind }: CareSpotProps) {
  switch (kind) {
    case 'exposition':
      return (
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#FBF2DF" />
          <circle cx="24" cy="24" r="9" fill="#E9B44C" stroke="#1F4E3D" strokeWidth="2" />
          <path
            d="M24 8V11M24 37V40M8 24H11M37 24H40M13 13L15.5 15.5M32.5 32.5L35 35M35 13L32.5 15.5M15.5 32.5L13 35"
            stroke="#1F4E3D"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'arrosage':
      return (
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#E4F0F1" />
          <path
            d="M24 10C24 10 14 22 14 29C14 34.5 18.5 39 24 39C29.5 39 34 34.5 34 29C34 22 24 10 24 10Z"
            fill="#6FB3B8"
            stroke="#1F4E3D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M20 29C20 31.5 21.8 33.5 24 34"
            stroke="#FFFDF9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'rempotage':
      return (
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#FAEAE2" />
          <path d="M14 22H34L31 37H17L14 22Z" fill="#C97E56" stroke="#1F4E3D" strokeWidth="2" strokeLinejoin="round" />
          <rect x="12" y="19" width="24" height="4" rx="2" fill="#D99873" stroke="#1F4E3D" strokeWidth="2" />
          <path d="M24 19V11" stroke="#1F4E3D" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 15C19 15 16 12 17 8C21 8 24 11 24 15Z" fill="#3B7A57" stroke="#1F4E3D" strokeWidth="1.6" />
          <path d="M24 14C29 14 32 11 31 7C27 7 24 10 24 14Z" fill="#1F4E3D" />
        </svg>
      )

    case 'engrais':
      return (
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#E6F0EB" />
          <rect x="18" y="18" width="12" height="18" rx="4" fill="#88BA9F" stroke="#1F4E3D" strokeWidth="2" />
          <path d="M21 18V14H27V18" stroke="#1F4E3D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 10V14" stroke="#1F4E3D" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 23C21.5 24.5 21 27 22.5 29C24 30.5 26 29.5 26.5 27.5C27 25.5 25.5 24 24 23Z" fill="#FFFDF9" />
        </svg>
      )
  }
}
