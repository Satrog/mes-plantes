import { memo, useId, type ReactNode } from 'react'
import type { ArtworkKey } from '../types/models'

interface LeafArtworkProps {
  kind: ArtworkKey
  size?: number
}

function renderArtworkLayers(kind: ArtworkKey, uid: string): ReactNode {
  switch (kind) {
    case 'zz':
      // Zamioculcas zamiifolia: upright arching fleshy stems + paired glossy pointed leaflets + specular sheen
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-zz-main`} x1="20" y1="10" x2="62" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2F7A5B" />
              <stop offset="100%" stopColor="#173E2F" />
            </linearGradient>
            <linearGradient id={`${uid}-zz-back`} x1="16" y1="22" x2="36" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B8967" />
              <stop offset="100%" stopColor="#1F4E3D" />
            </linearGradient>
          </defs>
          {/* Subtle soil mound */}
          <ellipse cx="40" cy="71" rx="16" ry="3.2" fill="#E3D7C3" />
          {/* Secondary shorter arching stem on left */}
          <path
            d="M36 70C31 57 27 42 26 26"
            stroke="#245B46"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M26 20C30 24 30 30 26 33C22 30 22 24 26 20Z" fill={`url(#${uid}-zz-back)`} />
          <path d="M26 37C19 35 13 30 12 24C19 25 24 30 26 37Z" fill="#28644B" />
          <path d="M28 50C20 48 14 43 13 37C20 38 25 43 28 50Z" fill="#1F4E3D" />
          <path d="M28 38C35 36 39 31 40 25C34 26 30 31 28 38Z" fill="#3B8967" />
          {/* Primary tall upright stem */}
          <path
            d="M44 71C45 51 45 31 44 13"
            stroke="#1B4636"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          {/* Terminal tip leaflet */}
          <path d="M44 7C49.5 13 49.5 21 44 25C38.5 21 38.5 13 44 7Z" fill={`url(#${uid}-zz-main)`} />
          {/* Left paired leaflets */}
          <path d="M43 27C33 25 26 19 25 13C33 14 39 19 43 27Z" fill="#1F4E3D" />
          <path d="M43 41C31 39 23 32 22 25C32 26 39 33 43 41Z" fill={`url(#${uid}-zz-main)`} />
          <path d="M43 56C32 54 25 47 24 40C33 41 39 48 43 56Z" fill="#183F30" />
          {/* Right paired leaflets */}
          <path d="M45 27C55 25 62 19 63 13C55 14 49 19 45 27Z" fill="#348062" />
          <path d="M45 41C57 39 65 32 66 25C56 26 49 33 45 41Z" fill={`url(#${uid}-zz-main)`} />
          <path d="M45 56C56 54 63 47 64 40C55 41 49 48 45 56Z" fill="#2A694F" />
          {/* Glossy waxy specular highlights */}
          <path d="M51 33C55 31 58 29 60 27.5" stroke="#B7DFC9" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M51 48C54 46.5 57 44.5 59 43" stroke="#A6D4BB" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M28 31.5C31 33.5 34 35 37 36.5" stroke="#9FCFB5" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M44 11.5C45.3 13.8 45.4 16.5 44.8 18.8" stroke="#C5E7D4" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )

    case 'maranta':
      // Maranta leuconeura 'Lemon Lime': oval dark-emerald leaves with feathered olive markings & bright chartreuse herringbone veins
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-mar-leaf`} x1="22" y1="10" x2="62" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26634B" />
              <stop offset="100%" stopColor="#163D2E" />
            </linearGradient>
          </defs>
          {/* Secondary tilted leaf behind */}
          <g transform="rotate(-20 34 58)">
            <path
              d="M27 22C37 25 43 37 40 49C38 56 32 60 27 60C22 60 16 56 14 49C11 37 17 25 27 22Z"
              fill="#235742"
            />
            <path d="M27 25V58" stroke="#AED95E" strokeWidth="1.7" strokeLinecap="round" />
            <path
              d="M27 33C22 34 18 37 16 40M27 33C32 34 36 37 38 40M27 42C22 43 18 46 16 49M27 42C32 43 36 46 38 49"
              stroke="#AED95E"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>
          {/* Main petiole */}
          <path d="M44 73C44 69 44 65 44 61" stroke="#316349" strokeWidth="2.8" strokeLinecap="round" />
          {/* Primary oval leaf */}
          <path
            d="M44 10C59 14 67 31 64 47C61 58 53 65 44 65C35 65 27 58 24 47C21 31 29 14 44 10Z"
            fill={`url(#${uid}-mar-leaf)`}
          />
          {/* Dark velvety inner blotches between veins */}
          <path d="M35 24C32 27 31 32 34 34C37 33 38 27 35 24Z" fill="#102C21" opacity="0.65" />
          <path d="M53 24C56 27 57 32 54 34C51 33 50 27 53 24Z" fill="#102C21" opacity="0.65" />
          <path d="M33 38C30 41 29 46 33 49C36 47 36 41 33 38Z" fill="#102C21" opacity="0.65" />
          <path d="M55 38C58 41 59 46 55 49C52 47 52 41 55 38Z" fill="#102C21" opacity="0.65" />
          {/* Feathered chartreuse-olive central band */}
          <path
            d="M44 15C50 21 52 35 50 48C48.5 56 46.5 60 44 60C41.5 60 39.5 56 38 48C36 35 38 21 44 15Z"
            fill="#4D8F5E"
            opacity="0.72"
          />
          {/* Crisp lemon-lime midrib & herringbone veins */}
          <path d="M44 13.5V62" stroke="#D1EE6C" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M44 22C38 23 32 26 28 31M44 22C50 23 56 26 60 31M44 33C37 34 30 38 26 44M44 33C51 34 58 38 62 44M44 45C38 46 32 50 29 54M44 45C50 46 56 50 59 54M44 55C40 56 37 58 35 60M44 55C48 56 51 58 53 60"
            stroke="#CBEB6B"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </>
      )

    case 'kalanchoe':
      // Kalanchoe blossfeldiana: scalloped fleshy succulent leaves + cluster of crisp 4-petal white blossoms with golden centers
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-kal-leaf`} x1="20" y1="36" x2="60" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B7F62" />
              <stop offset="100%" stopColor="#1D4C3B" />
            </linearGradient>
          </defs>
          {/* Scalloped succulent lower rosette */}
          <path
            d="M40 67C27 68 15 62 13 52C12 46 18 42 24 44C28 40 35 44 38 52C39 57 40 62 40 67Z"
            fill="#245A45"
            stroke="#A34924"
            strokeOpacity="0.4"
            strokeWidth="1.1"
          />
          <path
            d="M40 67C53 68 65 62 67 52C68 46 62 42 56 44C52 40 45 44 42 52C41 57 40 62 40 67Z"
            fill="#1D4B3A"
            stroke="#A34924"
            strokeOpacity="0.4"
            strokeWidth="1.1"
          />
          <path
            d="M40 66C32 59 29 49 32 41C35 37 45 37 48 41C51 49 48 59 40 66Z"
            fill={`url(#${uid}-kal-leaf)`}
          />
          <path d="M40 42V61" stroke="#79B193" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
          {/* Flower corymb stems */}
          <path
            d="M40 46V20M38 40L27 28M42 40L53 28M39 31L33 17M41 31L48 18"
            stroke="#225742"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Small green buds */}
          <circle cx="22" cy="31" r="2.2" fill="#88B696" />
          <circle cx="58" cy="31" r="2.2" fill="#88B696" />
          {/* Crisp 4-petal white Kalanchoe blossoms */}
          {[
            { cx: 40, cy: 21, r: 5.2 },
            { cx: 27, cy: 27, r: 4.5 },
            { cx: 53, cy: 27, r: 4.5 },
            { cx: 33, cy: 14, r: 4.0 },
            { cx: 48, cy: 15, r: 4.0 },
            { cx: 40, cy: 31, r: 3.6 },
          ].map((f, idx) => (
            <g key={idx}>
              <ellipse cx={f.cx} cy={f.cy - f.r * 0.68} rx={f.r * 0.56} ry={f.r * 0.66} fill="#FFFDF9" stroke="#D7DEC9" strokeWidth="0.9" />
              <ellipse cx={f.cx} cy={f.cy + f.r * 0.68} rx={f.r * 0.56} ry={f.r * 0.66} fill="#FFFDF9" stroke="#D7DEC9" strokeWidth="0.9" />
              <ellipse cx={f.cx - f.r * 0.68} cy={f.cy} rx={f.r * 0.66} ry={f.r * 0.56} fill="#FFFDF9" stroke="#D7DEC9" strokeWidth="0.9" />
              <ellipse cx={f.cx + f.r * 0.68} cy={f.cy} rx={f.r * 0.66} ry={f.r * 0.56} fill="#FFFDF9" stroke="#D7DEC9" strokeWidth="0.9" />
              <circle cx={f.cx} cy={f.cy} r={f.r * 0.36} fill="#E4B54B" />
            </g>
          ))}
        </>
      )

    case 'anthurium':
      // Anthurium crystallinum: deep velvety heart leaf with crisp crystal-silver palmate veining
      return (
        <>
          <defs>
            <radialGradient id={`${uid}-ant-velvet`} cx="40" cy="34" r="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#255A44" />
              <stop offset="65%" stopColor="#163C2E" />
              <stop offset="100%" stopColor="#0F2A20" />
            </radialGradient>
          </defs>
          {/* Secondary smaller heart leaf peeking behind */}
          <path
            d="M23 30C19 23 11 25 11 34C11 45 20 53 25 58C29 53 34 45 34 36C34 28 27 25 23 30Z"
            fill="#1D4B39"
          />
          <path d="M23 32L24 55" stroke="#B6D3C6" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          {/* Petiole */}
          <path d="M44 73C44 68 44 64 44 60" stroke="#1B4635" strokeWidth="2.8" strokeLinecap="round" />
          {/* Main velvety heart leaf */}
          <path
            d="M44 22C38 9 20 11 19 28C18 47 35 61 44 71C53 61 70 47 69 28C68 11 50 9 44 22Z"
            fill={`url(#${uid}-ant-velvet)`}
          />
          {/* Crystal-silver palmate veining */}
          <path d="M44 24.5V67" stroke="#E5F1EC" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M44 25C36 18 26 20 23 29M44 25C52 18 62 20 65 29"
            stroke="#E5F1EC"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M44 33C34 31 26 35 23 42M44 33C54 31 62 35 65 42"
            stroke="#D6EAE1"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M44 43C36 44 29 48 27 53M44 43C52 44 59 48 61 53"
            stroke="#C7E1D6"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M44 53C39 54 35 57 33 61M44 53C49 54 53 57 55 61"
            stroke="#B6D7C9"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="44" cy="24.5" r="2.5" fill="#F0F7F4" />
        </>
      )

    case 'philodendron':
      // Philodendron hederaceum 'Brasil': trailing heart leaves with vibrant lime/chartreuse central variegation stripe
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-phi-green`} x1="18" y1="12" x2="62" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26684E" />
              <stop offset="100%" stopColor="#164231" />
            </linearGradient>
          </defs>
          {/* Trailing vine stem */}
          <path
            d="M24 12C29 22 33 34 35 45C36 52 29 58 22 62"
            stroke="#275D45"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Smaller upper-left trailing heart leaf */}
          <g transform="rotate(-24 22 25)">
            <path
              d="M22 16C18 11 10 13 10 21C10 30 18 37 22 42C26 37 34 30 34 21C34 13 26 11 22 16Z"
              fill="#1E543F"
            />
            <path
              d="M22 18C20 18 17 21 18 27C18.5 32 21 37 22 39C24 35 26 30 25.5 25C25 20 23.5 18 22 18Z"
              fill="#B3E262"
            />
          </g>
          {/* Main heart leaf */}
          <path
            d="M46 21C39 11 23 14 23 31C23 49 38 62 46 71C54 62 69 49 69 31C69 14 53 11 46 21Z"
            fill={`url(#${uid}-phi-green)`}
          />
          {/* Signature 'Brasil' chartreuse & lime flame down the center */}
          <path
            d="M46 24C41 23 35 28 36 39C37 50 42 60 46 67C50 59 56 49 55 37C54 27 50 23 46 24Z"
            fill="#A6D959"
          />
          <path
            d="M46 28C43.5 31 41.5 40 43.5 50C44.5 56 45.5 61 46 63C48 57 50.5 48 49.5 39C48.5 32 47 29 46 28Z"
            fill="#DFF286"
          />
          {/* Fine midrib & lateral veins */}
          <path d="M46 19V67" stroke="#2B6A4F" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
          <path
            d="M46 31C41 32 37 35 34 39M46 31C51 32 55 35 58 39M46 43C41 44 37 47 35 51M46 43C51 44 55 47 57 51"
            stroke="#2B6A4F"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.55"
          />
        </>
      )

    case 'monstera':
      // Monstera deliciosa: unmistakable deep fenestrations (slits cut into silhouette) + true evenodd inner holes + midrib
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-mon-leaf`} x1="18" y1="8" x2="64" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2C7255" />
              <stop offset="100%" stopColor="#184332" />
            </linearGradient>
          </defs>
          {/* Smaller tucked young leaf behind left */}
          <path
            d="M22 40C15 39 10 45 11 53C12 60 19 65 24 67C26 60 27 46 22 40Z"
            fill="#2E7558"
            opacity="0.88"
          />
          {/* Main petiole */}
          <path d="M42 73C42 66 42 59 42 52" stroke="#1B4635" strokeWidth="3.2" strokeLinecap="round" />
          {/* Deeply fenestrated Monstera blade + cut-out inner holes */}
          <path
            fill={`url(#${uid}-mon-leaf)`}
            fillRule="evenodd"
            d="M42 8
               C51 9 58 13 62 19
               L49 23.5
               L66 24.5
               C68 28 69 32 68.5 35.5
               L50 37.5
               L68 40
               C67.5 44.5 65.5 48.5 63.5 51.5
               L49 50.5
               L60.5 55.5
               C57 60 52 62.5 47 60
               C44.5 58.5 43 56 42 53.5
               C41 56 39.5 58.5 37 60
               C32 62.5 27 60 23.5 55.5
               L35 50.5
               L20.5 51.5
               C18.5 48.5 16.5 44.5 16 40
               L34 37.5
               L15.5 35.5
               C15 32 16 28 18 24.5
               L35 23.5
               L22 19
               C26 13 33 9 42 8
               Z
               M31 28.5 C33.4 28.5 34.8 30 34.8 31.6 C34.8 33.2 33.4 34.6 31 34.6 C28.6 34.6 27.2 33.2 27.2 31.6 C27.2 30 28.6 28.5 31 28.5 Z
               M53 28.5 C55.4 28.5 56.8 30 56.8 31.6 C56.8 33.2 55.4 34.6 53 34.6 C50.6 34.6 49.2 33.2 49.2 31.6 C49.2 30 50.6 28.5 53 28.5 Z
               M32 41 C34.2 41 35.5 42.3 35.5 43.8 C35.5 45.3 34.2 46.6 32 46.6 C29.8 46.6 28.5 45.3 28.5 43.8 C28.5 42.3 29.8 41 32 41 Z
               M52 41 C54.2 41 55.5 42.3 55.5 43.8 C55.5 45.3 54.2 46.6 52 46.6 C49.8 46.6 48.5 45.3 48.5 43.8 C48.5 42.3 49.8 41 52 41 Z"
          />
          {/* Crisp central midrib & lobe ribs */}
          <path d="M42 12V54" stroke="#A6D4B9" strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M42 19L55 15M42 30L62 29M42 43L61 44M42 19L29 15M42 30L22 29M42 43L23 44"
            stroke="#8EC3A5"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.75"
          />
        </>
      )

    case 'pothos':
      // Epipremnum aureum (Pothos): cascading vine with dappled golden-cream marbled heart leaves
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-pot-leaf`} x1="14" y1="10" x2="66" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2E7555" />
              <stop offset="100%" stopColor="#1B4D39" />
            </linearGradient>
          </defs>
          {/* Cascading trailing vine stem */}
          <path
            d="M20 12C30 21 39 30 44 41C49 52 47 62 40 70"
            stroke="#366E4E"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Top-left heart leaf */}
          <g transform="rotate(-28 24 22)">
            <path
              d="M24 12C19 7 10 9 10 19C10 29 19 36 24 41C29 36 38 29 38 19C38 9 29 7 24 12Z"
              fill={`url(#${uid}-pot-leaf)`}
            />
            <path d="M16 18C19 16 23 19 22 24C18 26 14 23 16 18Z" fill="#E8DA88" opacity="0.88" />
            <path d="M27 25C30 23 33 25 31 29C28 31 25 28 27 25Z" fill="#D5DF78" opacity="0.85" />
            <path d="M24 15V38" stroke="#9FCFA9" strokeWidth="1.2" strokeLinecap="round" />
          </g>
          {/* Right middle heart leaf */}
          <g transform="rotate(24 54 34)">
            <path
              d="M54 22C49 16 39 19 39 30C39 41 49 49 54 54C59 49 69 41 69 30C69 19 59 16 54 22Z"
              fill="#26674C"
            />
            <path d="M46 28C50 25 54 28 53 33C49 36 44 33 46 28Z" fill="#EDE192" opacity="0.9" />
            <path d="M58 35C62 34 64 38 61 42C58 43 56 39 58 35Z" fill="#C9D96E" opacity="0.85" />
            <path d="M54 25V51" stroke="#A6D5AE" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          {/* Lower hanging heart leaf */}
          <g transform="rotate(-12 33 56)">
            <path
              d="M33 46C29 41 21 43 21 52C21 61 29 67 33 71C37 67 45 61 45 52C45 43 37 41 33 46Z"
              fill="#1E543E"
            />
            <path d="M27 52C30 50 33 52 32 57C29 58 26 56 27 52Z" fill="#E8DA88" opacity="0.85" />
            <path d="M35 58C38 56 41 58 39 62C37 63 34 61 35 58Z" fill="#D5DF78" opacity="0.8" />
            <path d="M33 48V68" stroke="#96C6A0" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </>
      )

    case 'ficus':
      // Ficus elastica: glossy broad leathery leaves + signature terracotta/coral midrib & pointed apical sheath
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-fic-leaf`} x1="16" y1="14" x2="64" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26634B" />
              <stop offset="100%" stopColor="#143A2C" />
            </linearGradient>
          </defs>
          {/* Woody upright stem */}
          <path d="M40 73V22" stroke="#6E4E3B" strokeWidth="3.2" strokeLinecap="round" />
          {/* Signature coral-red apical sheath / growing shoot */}
          <path d="M40 7C43.5 13 44 20 40 25C36 20 36.5 13 40 7Z" fill="#B85332" />
          <path d="M40 9C41.5 13 41.5 17 40 21" stroke="#E79C7C" strokeWidth="1.1" strokeLinecap="round" />
          {/* Left broad leathery leaf */}
          <path
            d="M39 46C24 46 12 36 12 25C19 20 34 26 39 46Z"
            fill="#1D4E3B"
          />
          <path d="M38 45C29 38 22 32 16 26.5" stroke="#C86844" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M21 26C25 26 29 28 31 31" stroke="#89BE9F" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
          {/* Right broad leathery leaf */}
          <path
            d="M41 42C56 42 68 32 68 21C61 16 46 22 41 42Z"
            fill={`url(#${uid}-fic-leaf)`}
          />
          <path d="M42 41C51 34 58 28 64 22.5" stroke="#D1734E" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M51 23C55 22.5 59 23.5 62 25" stroke="#A8D4BB" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
          {/* Lower foreground broad leaf */}
          <path
            d="M41 58C55 61 65 55 66 44C57 39 45 43 41 58Z"
            fill="#28674E"
          />
          <path d="M42 57C50 53 57 49 63 45" stroke="#C86844" strokeWidth="1.9" strokeLinecap="round" />
          {/* Lower left small leaf */}
          <path
            d="M39 62C26 64 17 59 16 50C24 46 34 49 39 62Z"
            fill="#194433"
          />
          <path d="M38 61C31 58 25 54 19 51" stroke="#BA5D3B" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )

    case 'calathea':
      // Calathea / Goeppertia: upright wavy-margined paddle leaves with feathered mint/silver stripes & subtle plum underside peek
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-cal-face`} x1="20" y1="10" x2="62" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#25624B" />
              <stop offset="100%" stopColor="#143B2C" />
            </linearGradient>
          </defs>
          {/* Stems */}
          <path d="M40 73C38 64 36 58 34 52" stroke="#5A2A3B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M42 73C44 65 46 59 48 54" stroke="#225541" strokeWidth="2.6" strokeLinecap="round" />
          {/* Back leaf with plum-burgundy underside peek */}
          <path
            d="M27 17C35 20 39 32 37 45C36 51 32 56 28 56C22 56 17 49 16 38C15 26 20 19 27 17Z"
            fill="#6D2E42"
          />
          <path
            d="M28 17C34 21 37 32 35 44C34 50 31 54 28 55C24 51 23 41 24 31C25 24 26 19 28 17Z"
            fill="#1D513D"
          />
          <path
            d="M29 25C31 26 33 28 34 31M29 33C31 34 33 36 34 39M29 41C31 42 32 44 33 47"
            stroke="#B4DEC7"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {/* Primary wavy-margined paddle leaf */}
          <path
            d="M49 9C56 11 63 18 62 24C64 29 64 35 61 40C62 46 59 53 54 57C51 60 47 61 44 59C39 56 35 49 36 42C34 36 35 29 38 24C39 17 43 11 49 9Z"
            fill={`url(#${uid}-cal-face)`}
          />
          {/* Subtle plum curled edge hint */}
          <path
            d="M61 40C62 44 60 50 56 54C58 49 59 44 61 40Z"
            fill="#763348"
          />
          {/* Midrib & feathered mint-silver brushstroke stripes */}
          <path d="M49 12C49 28 48 44 47 58" stroke="#D1EDE0" strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M49 20C45 21 41 23 39 26M49 20C53 21 57 23 59 26
               M49 29C44 30 40 33 38 37M49 29C54 30 58 33 60 37
               M48 39C44 40 40 43 38 47M48 39C53 40 56 43 58 47
               M48 49C45 50 42 52 40 55M48 49C51 50 54 52 55 55"
            stroke="#AEDBC3"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )

    case 'pilea':
      // Pilea peperomioides: slender radiating petioles holding circular peltate coin leaves with off-center attachment dots
      return (
        <>
          <defs>
            <radialGradient id={`${uid}-pil-coin`} cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#468F6B" />
              <stop offset="100%" stopColor="#215B43" />
            </radialGradient>
          </defs>
          {/* Compact woody center stem */}
          <path d="M40 72V47" stroke="#5E4C3C" strokeWidth="3.2" strokeLinecap="round" />
          {/* Slender radiating petioles */}
          <path
            d="M40 53L21 37M40 51L59 35M40 49L40 23M40 55L23 55M40 55L57 54"
            stroke="#4C8263"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Back/upper coin leaves */}
          <circle cx="40" cy="21" r="10.5" fill={`url(#${uid}-pil-coin)`} />
          <circle cx="40" cy="23.5" r="1.8" fill="#D5ECD8" />
          <path d="M40 23.5L35 16M40 23.5L45 16M40 23.5L33 25M40 23.5L47 25" stroke="#85C19E" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />

          <circle cx="20" cy="36" r="10" fill="#2A6D51" />
          <circle cx="21.5" cy="37.5" r="1.7" fill="#D5ECD8" />

          <circle cx="60" cy="34" r="10" fill="#327A5C" />
          <circle cx="58.5" cy="35.5" r="1.7" fill="#D5ECD8" />

          {/* Lower coin leaves */}
          <circle cx="22" cy="56" r="9" fill="#1F563F" />
          <circle cx="23.5" cy="56" r="1.5" fill="#CBE4D0" />

          <circle cx="58" cy="55" r="9" fill="#28694E" />
          <circle cx="56.5" cy="55" r="1.5" fill="#CBE4D0" />

          {/* Front center coin leaf */}
          <circle cx="40" cy="43" r="11" fill={`url(#${uid}-pil-coin)`} stroke="#1B4B37" strokeWidth="0.7" />
          <circle cx="40" cy="45.5" r="1.9" fill="#E3F2E5" />
          <path d="M40 45.5L34 38M40 45.5L46 38M40 45.5L40 34" stroke="#98CFAF" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        </>
      )

    case 'spathiphyllum':
      // Spathiphyllum (Fleur de lune): arching glossy dark leaves + iconic white hooded spathe bracts & creamy-gold spadix
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-spa-spathe`} x1="25" y1="10" x2="56" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#E1EAE2" />
            </linearGradient>
          </defs>
          {/* Arching glossy dark lance-shaped leaves */}
          <path d="M40 72C34 52 20 35 12 31C17 44 25 59 38 72Z" fill="#1A4C39" />
          <path d="M40 72C46 52 60 35 68 31C63 44 55 59 42 72Z" fill="#235E47" />
          <path d="M39 72C31 56 26 42 23 26C30 35 37 52 39 72Z" fill="#296B52" />
          <path d="M41 72C49 56 54 42 57 26C50 35 43 52 41 72Z" fill="#1D513D" />
          {/* Flower stalks */}
          <path d="M37 72C35 55 32 42 30 30" stroke="#2B6D52" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 72C46 53 49 38 51 24" stroke="#2B6D52" strokeWidth="2.3" strokeLinecap="round" />
          {/* Secondary white hooded spathe (left) */}
          <path
            d="M28 18C34 22 37 31 35 38C32 41 26 40 23 36C21 29 23 22 28 18Z"
            fill={`url(#${uid}-spa-spathe)`}
            stroke="#C7D6CA"
            strokeWidth="1"
          />
          <rect x="27.5" y="25" width="3.2" height="10" rx="1.6" fill="#E3C468" />
          {/* Primary tall white hooded spathe (right) */}
          <path
            d="M52 8C59 14 62 25 58 34C54 39 46 38 43 32C41 23 45 14 52 8Z"
            fill={`url(#${uid}-spa-spathe)`}
            stroke="#C4D4C7"
            strokeWidth="1.1"
          />
          {/* Subtle green tip on spathe */}
          <path d="M52 8C53.5 9.5 54 11 53.5 12.5C52 11.5 51.5 10 52 8Z" fill="#77AD8A" />
          {/* Textured creamy-gold spadix */}
          <rect x="49.5" y="18" width="4" height="13.5" rx="2" fill="#E6C667" />
          <path d="M50.5 20.5H52.5M50.5 23.5H52.5M50.5 26.5H52.5" stroke="#C9A241" strokeWidth="0.9" strokeLinecap="round" />
        </>
      )

    case 'aloe':
      // Aloe vera: symmetrical fan rosette of fleshy triangular-lanceolate leaves with serrated pale teeth
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-alo-leaf`} x1="40" y1="10" x2="40" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#529574" />
              <stop offset="100%" stopColor="#235B44" />
            </linearGradient>
          </defs>
          {/* Outer wide spreading leaves */}
          <path
            d="M38 69C24 63 13 50 9 36C18 41 29 51 39 63Z"
            fill="#28634B"
          />
          <path
            d="M42 69C56 63 67 50 71 36C62 41 51 51 41 63Z"
            fill="#245A44"
          />
          {/* Mid fan leaves */}
          <path
            d="M39 70C27 56 20 38 19 20C28 29 35 45 40 64Z"
            fill="#377B5E"
          />
          <path
            d="M41 70C53 56 60 38 61 20C52 29 45 45 40 64Z"
            fill="#2F7155"
          />
          {/* Central tall upright lance leaf */}
          <path
            d="M40 9C45 25 47 47 45 69H35C33 47 35 25 40 9Z"
            fill={`url(#${uid}-alo-leaf)`}
          />
          {/* Subtle pale aloe speckles */}
          <circle cx="38" cy="36" r="1" fill="#CBE3CF" opacity="0.6" />
          <circle cx="42" cy="43" r="1.1" fill="#CBE3CF" opacity="0.55" />
          <circle cx="27" cy="39" r="0.9" fill="#CBE3CF" opacity="0.55" />
          <circle cx="53" cy="39" r="0.9" fill="#CBE3CF" opacity="0.55" />
          {/* Crisp serrated pale marginal teeth */}
          <path
            d="M35 28L33 27L35 32M34 39L32 38L34 43M34 50L32 49L34 54
               M45 28L47 27L45 32M46 39L48 38L46 43M46 50L48 49L46 54
               M21 30L18 29L22 34M24 41L21 40L25 45
               M59 30L62 29L58 34M56 41L59 40L55 45"
            stroke="#DCEBD9"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Compact terracotta/stone collar */}
          <ellipse cx="40" cy="70" rx="13" ry="3.2" fill="#D8C9B3" />
        </>
      )

    case 'fougere':
      // Fougère (Nephrolepis / Boston fern): fountain of gracefully arching pinnate fronds with alternating paired pinnae
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-fou-frond`} x1="40" y1="10" x2="40" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4A936D" />
              <stop offset="100%" stopColor="#1D4E3D" />
            </linearGradient>
          </defs>
          {/* Central upright arching rachis */}
          <path d="M40 71C40 49 41 27 45 10" stroke="#1E4D3B" strokeWidth="2.1" strokeLinecap="round" />
          {/* Left arching rachis */}
          <path d="M39 71C32 51 22 33 11 23" stroke="#1E4D3B" strokeWidth="2" strokeLinecap="round" />
          {/* Right arching rachis */}
          <path d="M41 71C48 51 58 33 69 23" stroke="#1E4D3B" strokeWidth="2" strokeLinecap="round" />
          {/* Lower side arching stems */}
          <path d="M38 71C28 60 18 52 9 48" stroke="#255D47" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M42 71C52 60 62 52 71 48" stroke="#255D47" strokeWidth="1.7" strokeLinecap="round" />

          {/* Paired pinnae along central frond */}
          {[
            { y: 60, w: 6.5 },
            { y: 52, w: 7.5 },
            { y: 44, w: 7.2 },
            { y: 36, w: 6.5 },
            { y: 28, w: 5.5 },
            { y: 21, w: 4.3 },
            { y: 15, w: 3.1 },
          ].map((p, i) => {
            const xCenter = 40 + i * 0.65
            return (
              <g key={`c-${i}`}>
                <ellipse cx={xCenter - p.w * 0.65} cy={p.y} rx={p.w * 0.68} ry="2.2" transform={`rotate(-18 ${xCenter - p.w * 0.65} ${p.y})`} fill={`url(#${uid}-fou-frond)`} />
                <ellipse cx={xCenter + p.w * 0.65} cy={p.y - 1.5} rx={p.w * 0.68} ry="2.2" transform={`rotate(18 ${xCenter + p.w * 0.65} ${p.y - 1.5})`} fill="#2E7356" />
              </g>
            )
          })}

          {/* Pinnae along left frond */}
          {[
            { x: 32, y: 55, w: 5.8 },
            { x: 28, y: 47, w: 6.0 },
            { x: 24, y: 39, w: 5.4 },
            { x: 19, y: 32, w: 4.6 },
            { x: 15, y: 27, w: 3.6 },
          ].map((p, i) => (
            <g key={`l-${i}`}>
              <ellipse cx={p.x - 3.6} cy={p.y + 1.5} rx={p.w * 0.62} ry="2" transform={`rotate(-52 ${p.x - 3.6} ${p.y + 1.5})`} fill="#235A44" />
              <ellipse cx={p.x + 3.6} cy={p.y - 1.5} rx={p.w * 0.62} ry="2" transform={`rotate(-22 ${p.x + 3.6} ${p.y - 1.5})`} fill="#387F60" />
            </g>
          ))}

          {/* Pinnae along right frond */}
          {[
            { x: 48, y: 55, w: 5.8 },
            { x: 52, y: 47, w: 6.0 },
            { x: 56, y: 39, w: 5.4 },
            { x: 61, y: 32, w: 4.6 },
            { x: 65, y: 27, w: 3.6 },
          ].map((p, i) => (
            <g key={`r-${i}`}>
              <ellipse cx={p.x + 3.6} cy={p.y + 1.5} rx={p.w * 0.62} ry="2" transform={`rotate(52 ${p.x + 3.6} ${p.y + 1.5})`} fill="#235A44" />
              <ellipse cx={p.x - 3.6} cy={p.y - 1.5} rx={p.w * 0.62} ry="2" transform={`rotate(22 ${p.x - 3.6} ${p.y - 1.5})`} fill="#387F60" />
            </g>
          ))}

          {/* Lower frond pinnae */}
          <ellipse cx="22" cy="56" rx="4.2" ry="1.8" transform="rotate(-60 22 56)" fill="#2D6E52" />
          <ellipse cx="16" cy="51" rx="3.8" ry="1.7" transform="rotate(-65 16 51)" fill="#3A8363" />
          <ellipse cx="58" cy="56" rx="4.2" ry="1.8" transform="rotate(60 58 56)" fill="#2D6E52" />
          <ellipse cx="64" cy="51" rx="3.8" ry="1.7" transform="rotate(65 64 51)" fill="#3A8363" />
          {/* Delicate unfurling crozier center */}
          <path d="M40 70C39 62 41 56 44 54C46 53 46.5 56 44.5 57" stroke="#6FB48B" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )

    case 'cactus':
      // Columnar cactus with side arm, ribs, areole spine clusters, crown bloom, and warm terracotta pot
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-cac-body`} x1="28" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B8465" />
              <stop offset="100%" stopColor="#1D4E3D" />
            </linearGradient>
            <linearGradient id={`${uid}-cac-pot`} x1="25" y1="53" x2="55" y2="73" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#CE825B" />
              <stop offset="100%" stopColor="#A34924" />
            </linearGradient>
          </defs>
          {/* Side arm */}
          <path
            d="M46 40H54C58 40 60 37 60 33V26C60 22.5 57.5 20 54.5 20C51.5 20 49.5 22.5 49.5 26V32H46"
            fill="#28694F"
          />
          <path d="M54.5 22V33" stroke="#184232" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
          {/* Main columnar stem */}
          <rect x="29" y="13" width="18" height="42" rx="9" fill={`url(#${uid}-cac-body)`} />
          {/* Vertical ribs */}
          <path d="M34.5 16V52M41.5 16V52" stroke="#163C2E" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
          {/* Areole spine clusters */}
          {[22, 30, 38, 46].map((y) => (
            <g key={y} stroke="#F3EBD8" strokeWidth="1.1" strokeLinecap="round">
              <path d={`M29 ${y}L26.5 ${y - 1.5}M29 ${y}L26.5 ${y + 1.5}`} />
              <path d={`M47 ${y}L49.5 ${y - 1.5}M47 ${y}L49.5 ${y + 1.5}`} />
              <path d={`M38 ${y - 2}L36.5 ${y - 3.5}M38 ${y - 2}L39.5 ${y - 3.5}`} />
            </g>
          ))}
          <g stroke="#F3EBD8" strokeWidth="1" strokeLinecap="round">
            <path d="M60 26L62.2 24.8M60 26L62.2 27.2" />
            <path d="M54.5 20L53.5 17.8M54.5 20L55.5 17.8" />
          </g>
          {/* Small crown terracotta-gold blossom */}
          <path d="M38 14C34 11 34 7 38 6C42 7 42 11 38 14Z" fill="#D96B43" />
          <path d="M38 14C33 13 31 10 33 7.5C35.5 8.5 37 11 38 14Z" fill="#B84B28" />
          <path d="M38 14C43 13 45 10 43 7.5C40.5 8.5 39 11 38 14Z" fill="#B84B28" />
          <circle cx="38" cy="10.5" r="1.6" fill="#F2C85B" />
          {/* Warm terracotta pot */}
          <path d="M25 53H51L48 73H28L25 53Z" fill={`url(#${uid}-cac-pot)`} />
          <rect x="23" y="51" width="30" height="4.8" rx="2.4" fill="#D9926C" />
        </>
      )

    case 'orchidee':
      // Phalaenopsis moth orchid: glossy basal leaves + arching spike with 2–3 blossoms (cream-blush petals + magenta-terracotta lip) + bud
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-orc-petal`} x1="20" y1="10" x2="60" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#F5E4DA" />
            </linearGradient>
          </defs>
          {/* Low warm ceramic dish */}
          <path d="M24 61H56L52 72H28L24 61Z" fill="#C98A63" />
          <rect x="22" y="59" width="36" height="4" rx="2" fill="#DCAA87" />
          {/* Glossy basal leaves */}
          <path d="M39 60C28 59 17 55 15 47C23 47 33 52 39 60Z" fill="#1F4E3D" />
          <path d="M41 60C52 59 63 55 65 47C57 47 47 52 41 60Z" fill="#29664F" />
          <path d="M22 50C26 51 30 53 33 55" stroke="#89C0A1" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          {/* Tall arching flower spike */}
          <path
            d="M39 59C38 42 36 23 44 13C49 8 56 10 59 16"
            stroke="#2D6A4F"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Terminal bud */}
          <ellipse cx="60" cy="18" rx="2.6" ry="3.6" transform="rotate(20 60 18)" fill="#E7C9BE" stroke="#B68B7E" strokeWidth="0.8" />
          {/* Upper blossom */}
          <g transform="translate(46 21)">
            <ellipse cx="0" cy="-5.2" rx="3.4" ry="4.8" fill={`url(#${uid}-orc-petal)`} stroke="#E2CDC2" strokeWidth="0.8" />
            <ellipse cx="-5.5" cy="-1" rx="5.2" ry="4" transform="rotate(-14 -5.5 -1)" fill={`url(#${uid}-orc-petal)`} stroke="#E2CDC2" strokeWidth="0.8" />
            <ellipse cx="5.5" cy="-1" rx="5.2" ry="4" transform="rotate(14 5.5 -1)" fill={`url(#${uid}-orc-petal)`} stroke="#E2CDC2" strokeWidth="0.8" />
            <ellipse cx="-3.2" cy="4.4" rx="2.9" ry="4.2" transform="rotate(18 -3.2 4.4)" fill="#F9ECE5" stroke="#E2CDC2" strokeWidth="0.8" />
            <ellipse cx="3.2" cy="4.4" rx="2.9" ry="4.2" transform="rotate(-18 3.2 4.4)" fill="#F9ECE5" stroke="#E2CDC2" strokeWidth="0.8" />
            <path d="M0 -1.5C2.5 -1.5 3.6 1 2.2 3.8C1 5.2 -1 5.2 -2.2 3.8C-3.6 1 -2.5 -1.5 0 -1.5Z" fill="#A34924" />
            <circle cx="0" cy="0.2" r="1.3" fill="#E8B84E" />
          </g>
          {/* Lower primary blossom */}
          <g transform="translate(36 37)">
            <ellipse cx="0" cy="-5.8" rx="3.8" ry="5.3" fill={`url(#${uid}-orc-petal)`} stroke="#DEC5B9" strokeWidth="0.8" />
            <ellipse cx="-6.2" cy="-1" rx="5.8" ry="4.4" transform="rotate(-12 -6.2 -1)" fill={`url(#${uid}-orc-petal)`} stroke="#DEC5B9" strokeWidth="0.8" />
            <ellipse cx="6.2" cy="-1" rx="5.8" ry="4.4" transform="rotate(12 6.2 -1)" fill={`url(#${uid}-orc-petal)`} stroke="#DEC5B9" strokeWidth="0.8" />
            <ellipse cx="-3.6" cy="4.8" rx="3.2" ry="4.6" transform="rotate(18 -3.6 4.8)" fill="#F9ECE5" stroke="#DEC5B9" strokeWidth="0.8" />
            <ellipse cx="3.6" cy="4.8" rx="3.2" ry="4.6" transform="rotate(-18 3.6 4.8)" fill="#F9ECE5" stroke="#DEC5B9" strokeWidth="0.8" />
            <path d="M0 -1.6C2.8 -1.6 4 1.2 2.4 4.2C1.1 5.8 -1.1 5.8 -2.4 4.2C-4 1.2 -2.8 -1.6 0 -1.6Z" fill="#B0464E" />
            <circle cx="0" cy="0.2" r="1.4" fill="#EBBE52" />
          </g>
        </>
      )

    case 'palm':
      // Areca / Kentia palm: multi-cane slender base fanning into arching feathery fronds with narrow ribbon leaflets
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-pal-frond`} x1="12" y1="12" x2="68" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B8463" />
              <stop offset="100%" stopColor="#1D4E3D" />
            </linearGradient>
          </defs>
          {/* Multi-cane slender base */}
          <path d="M36 72C36 62 35 53 33 46" stroke="#4D7D5C" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 72C40 60 40 50 40 42" stroke="#3B6E4E" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M44 72C44 62 45 53 47 46" stroke="#4D7D5C" strokeWidth="2.4" strokeLinecap="round" />
          {/* Arching central frond */}
          <path d="M40 46C40 31 44 17 51 9" stroke="#235C45" strokeWidth="1.9" strokeLinecap="round" />
          {/* Left arching frond */}
          <path d="M35 48C27 34 19 24 9 20" stroke="#1E523D" strokeWidth="1.9" strokeLinecap="round" />
          {/* Right arching frond */}
          <path d="M45 48C53 35 62 27 71 25" stroke="#1E523D" strokeWidth="1.9" strokeLinecap="round" />
          {/* Lower left frond */}
          <path d="M34 54C24 47 16 44 8 45" stroke="#2A6A50" strokeWidth="1.6" strokeLinecap="round" />

          {/* Feathery ribbon leaflets on left frond */}
          <path
            d="M31 42C24 38 19 41 15 47M27 36C20 32 15 35 11 40M23 30C16 26 11 28 8 33M18 25C13 21 9 22 7 26
               M31 42C30 34 32 28 36 24M27 36C26 28 28 22 32 18M22 30C21 22 23 17 27 14"
            stroke={`url(#${uid}-pal-frond)`}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Feathery ribbon leaflets on central frond */}
          <path
            d="M41 38C35 32 30 33 27 37M42 30C36 24 31 24 28 28M44 22C38 16 34 16 31 19M47 15C42 10 38 10 36 13
               M41 38C47 32 52 33 55 37M42 30C49 25 54 26 57 30M44 22C51 17 56 18 59 22M47 15C53 11 58 12 60 16"
            stroke="#2B6E52"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Feathery ribbon leaflets on right frond */}
          <path
            d="M49 42C55 39 61 42 65 48M54 36C60 33 66 36 69 41M59 31C65 28 70 31 72 35
               M50 41C52 33 55 27 59 23M55 35C58 28 62 23 66 20M61 30C64 25 68 22 71 21"
            stroke="#235A43"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Lower left ribbon tips */}
          <path
            d="M25 49C19 52 15 56 13 61M18 46C13 49 10 53 9 57"
            stroke="#337659"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </>
      )

    case 'dracaena':
      // Dracaena marginata: woody ringed cane topped with spiky crown of narrow sword leaves edged in reddish-terracotta
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-dra-cane`} x1="36" y1="36" x2="44" y2="73" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9C7D63" />
              <stop offset="100%" stopColor="#725742" />
            </linearGradient>
          </defs>
          {/* Woody ringed cane */}
          <path d="M37 73L38 36H42L43 73H37Z" fill={`url(#${uid}-dra-cane)`} />
          {/* Leaf-scar rings */}
          <path d="M37.5 44H42.5M37.4 51H42.6M37.3 58H42.7M37.2 65H42.8" stroke="#5A4332" strokeWidth="1.3" strokeLinecap="round" />
          {/* Spiky crown of narrow sword leaves edged in terracotta-red */}
          {[
            'M40 37C33 27 24 19 14 16C22 22 30 30 38 38Z',
            'M40 37C47 27 56 19 66 16C58 22 50 30 42 38Z',
            'M39 38C28 32 18 30 8 32C18 34 28 36 39 39Z',
            'M41 38C52 32 62 30 72 32C62 34 52 36 41 39Z',
            'M39 39C29 38 20 41 12 48C21 43 30 41 39 40Z',
            'M41 39C51 38 60 41 68 48C59 43 50 41 41 40Z',
          ].map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill={idx % 2 === 0 ? '#1F533E' : '#2D6F53'}
              stroke="#B24E2C"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
          ))}
          {/* Central upright crown sword leaves */}
          <path d="M40 37C36 24 33 14 31 7C36 14 39 24 41 37Z" fill="#2A6B50" stroke="#B85330" strokeWidth="1.1" />
          <path d="M40 37C44 24 47 14 49 7C44 14 41 24 39 37Z" fill="#225B43" stroke="#B85330" strokeWidth="1.1" />
          <path d="M40 37C39 24 39 14 40 6C41 14 41 24 40 37Z" fill="#3B8463" stroke="#C25C38" strokeWidth="1" />
        </>
      )

    case 'sansevieria':
      // Sansevieria / Dracaena trifasciata: tall sword-shaped upright blades with golden edges and tiger banding
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-sans-g`} x1="30" y1="8" x2="50" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B7E5C" />
              <stop offset="100%" stopColor="#1B4635" />
            </linearGradient>
          </defs>
          <ellipse cx="40" cy="71" rx="17" ry="3.2" fill="#E3D7C3" />
          <path d="M28 70C23 53 20 34 22 17C26 22 30 42 33 70Z" fill="#E9C75B" />
          <path d="M28.5 70C24.5 53 22 35 23 20C26.5 25 29.5 43 32 70Z" fill="#2A654A" />
          <path d="M23.5 34H27.5M24.5 45H29M26 56H30.5" stroke="#629D7A" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <path d="M52 70C57 52 60 35 58 19C53 24 49 43 46 70Z" fill="#E9C75B" />
          <path d="M51 70C55.5 53 58 36 57 22C53 26 49.5 44 47 70Z" fill="#22553E" />
          <path d="M51 35H55.5M50 47H54.5M48.5 58H53" stroke="#5A9673" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <path d="M35 71C34 49 35 24 40 7C45 24 46 49 45 71Z" fill="#F0CF65" />
          <path d="M36.5 71C35.8 49 36.6 25 40 10C43.4 25 44.2 49 43.5 71Z" fill={`url(#${uid}-sans-g)`} />
          <path d="M37.5 24H42.5M37 35H43M37 46H43M37.5 57H42.5" stroke="#85BC98" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
        </>
      )

    case 'oxalis':
      // Oxalis triangularis: deep plum-purple triangular butterfly leaflets with lilac chevrons + pale pink blossom
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-ox-dark`} x1="14" y1="18" x2="66" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D286F" />
              <stop offset="100%" stopColor="#3B1242" />
            </linearGradient>
          </defs>
          <path d="M40 72C39 60 36 49 32 39M40 72C41 58 45 48 51 38M40 72C40 56 40 36 42 20" stroke="#7A3B73" strokeWidth="1.8" strokeLinecap="round" />
          <g transform="translate(27 40)">
            <path d="M0 0L-13 -9L-10 6Z" fill="#521C58" />
            <path d="M0 0L2 -15L12 -4Z" fill="#63226A" />
            <path d="M0 0L-8 11L7 10Z" fill="#46164C" />
            <path d="M-8 -5L-5 2M2 -9L6 -3" stroke="#B678C4" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
          </g>
          <g transform="translate(53 41)">
            <path d="M0 0L13 -8L10 7Z" fill={`url(#${uid}-ox-dark)`} />
            <path d="M0 0L-2 -14L-12 -3Z" fill="#6B2872" />
            <path d="M0 0L9 11L-6 10Z" fill="#47164D" />
            <path d="M8 -4L5 3M-2 -8L-6 -2" stroke="#C58AD2" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
          </g>
          <g transform="translate(40 52)">
            <path d="M0 0L-13 -6L-9 9Z" fill="#5B1F62" />
            <path d="M0 0L13 -6L9 9Z" fill="#6D2873" />
            <path d="M0 0L-7 -15L7 -15Z" fill="#7D3284" />
            <path d="M-4 -10L0 -7L4 -10" stroke="#D29BE0" strokeWidth="1.4" strokeLinecap="round" />
          </g>
          <g transform="translate(42 18)">
            <ellipse cx="0" cy="-6" rx="3.4" ry="5.2" fill="#F9E9F7" />
            <ellipse cx="5.5" cy="-1.5" rx="3.4" ry="5.2" transform="rotate(72 5.5 -1.5)" fill="#F3D9F0" />
            <ellipse cx="3.5" cy="5" rx="3.4" ry="5.2" transform="rotate(144 3.5 5)" fill="#F9E9F7" />
            <ellipse cx="-3.5" cy="5" rx="3.4" ry="5.2" transform="rotate(-144 -3.5 5)" fill="#F3D9F0" />
            <ellipse cx="-5.5" cy="-1.5" rx="3.4" ry="5.2" transform="rotate(-72 -5.5 -1.5)" fill="#F9E9F7" />
            <circle cx="0" cy="0" r="2.2" fill="#E8C252" />
          </g>
        </>
      )

    case 'dieffenbachia':
      // Dieffenbachia: broad lush dark-green oval leaves with creamy ivory center variegation & speckles
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-dief-g`} x1="20" y1="12" x2="62" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#266446" />
              <stop offset="100%" stopColor="#163E2B" />
            </linearGradient>
          </defs>
          <path d="M40 73V45" stroke="#2D6A4A" strokeWidth="3.6" strokeLinecap="round" />
          <g transform="rotate(-26 36 52)">
            <path d="M26 16C36 20 42 34 38 48C35 55 29 58 26 58C23 58 17 55 14 48C10 34 16 20 26 16Z" fill="#1F563B" />
            <path d="M26 22C31 26 33 36 31 46C29 51 27 53 26 53C25 53 23 51 21 46C19 36 21 26 26 22Z" fill="#EAF2C8" opacity="0.85" />
            <path d="M26 19V55" stroke="#539162" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g transform="rotate(14 44 50)">
            <path d="M44 10C58 15 65 32 61 48C58 58 51 63 44 63C37 63 30 58 27 48C23 32 30 15 44 10Z" fill={`url(#${uid}-dief-g)`} />
            <path d="M44 17C52 22 55 35 52 48C50 54 47 57 44 57C41 57 38 54 36 48C33 35 36 22 44 17Z" fill="#F2F6D5" />
            <circle cx="40" cy="30" r="2.2" fill="#3B7E52" opacity="0.65" />
            <circle cx="48" cy="38" r="2.5" fill="#2F6F47" opacity="0.6" />
            <circle cx="41" cy="45" r="2" fill="#3B7E52" opacity="0.6" />
            <circle cx="47" cy="26" r="1.7" fill="#3B7E52" opacity="0.55" />
            <path d="M44 14V60" stroke="#64A36E" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        </>
      )

    case 'asparagus':
      // Asparagus setaceus (plumeux): airy feathery emerald fronds radiating in delicate cloud-like tiers
      return (
        <>
          <ellipse cx="40" cy="71" rx="15" ry="3" fill="#E3D7C3" />
          <path d="M40 70C36 52 28 38 14 31M40 70C42 49 46 31 54 14M40 70C45 54 55 43 68 38M40 70C34 56 26 49 16 49" stroke="#245D41" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 31C19 25 29 26 36 33C29 37 19 37 12 31Z" fill="#3D8D60" opacity="0.9" />
          <path d="M14 49C21 44 30 45 36 51C29 54 20 54 14 49Z" fill="#2E754E" opacity="0.9" />
          <path d="M41 25C47 16 57 12 65 16C61 24 52 29 41 25Z" fill="#4BA06D" opacity="0.92" />
          <path d="M44 41C52 34 62 33 70 38C63 44 53 45 44 41Z" fill="#368458" opacity="0.9" />
          <path d="M27 22C34 14 44 12 51 18C45 24 35 26 27 22Z" fill="#57B079" opacity="0.9" />
          <path d="M16 31H32M18 49H32M45 21H60M48 39H65M31 19H46" stroke="#A8E0B7" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="2 3" />
        </>
      )

    case 'sophora':
      // Sophora prostrata 'Little Baby': delicate zig-zagging woody brown twigs with tiny rounded green leaflets
      return (
        <>
          <ellipse cx="40" cy="71" rx="14" ry="3" fill="#E3D7C3" />
          <path d="M40 70L36 56L44 46L34 34L42 22L36 12" stroke="#6B4C35" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 56L24 50L18 39" stroke="#7A583E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 46L56 41L62 29" stroke="#7A583E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 34L22 27L26 17" stroke="#7A583E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 22L54 18" stroke="#7A583E" strokeWidth="1.6" strokeLinecap="round" />
          {[
            [32, 14], [40, 12], [47, 17], [55, 16], [52, 22],
            [26, 17], [20, 24], [27, 27], [38, 26], [30, 34],
            [17, 37], [22, 43], [28, 48], [19, 49], [48, 37],
            [56, 35], [62, 28], [63, 35], [52, 45], [40, 46],
            [32, 54], [44, 55],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx % 3 === 0 ? 3.2 : 2.7}
              fill={idx % 2 === 0 ? '#4B975C' : '#357A48'}
            />
          ))}
        </>
      )

    case 'chlorophytum':
      // Chlorophytum comosum (Plante araignée): arching fountain of green-and-white striped ribbons + hanging spiderettes
      return (
        <>
          <ellipse cx="40" cy="69" rx="14" ry="3" fill="#E3D7C3" />
          <path d="M40 67C30 47 21 31 11 26C21 23 32 34 40 56Z" fill="#2F7A52" />
          <path d="M38 61C30 44 22 32 14 27" stroke="#F4F9F2" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M40 67C50 47 59 31 69 26C59 23 48 34 40 56Z" fill="#3B8C60" />
          <path d="M42 61C50 44 58 32 66 27" stroke="#F4F9F2" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M40 66C36 43 34 22 39 10C45 22 44 43 40 66Z" fill="#296E4A" />
          <path d="M40 60C39 40 39 24 39.5 14" stroke="#F4F9F2" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 67C28 56 17 51 9 54C16 46 28 48 40 62Z" fill="#235E3F" />
          <path d="M40 67C52 56 63 51 71 54C64 46 52 48 40 62Z" fill="#2B724C" />
          <path d="M46 40C58 38 66 46 66 61" stroke="#A6C88C" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M66 61L61 68M66 61L66 70M66 61L71 68" stroke="#429666" strokeWidth="2" strokeLinecap="round" />
        </>
      )

    case 'alocasia':
      // Alocasia Zebrina / Polly: dramatic dark-velvet arrowhead leaf with bold ivory ribs & striped petiole
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-alo-g`} x1="20" y1="14" x2="62" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E4D3B" />
              <stop offset="100%" stopColor="#0E2B20" />
            </linearGradient>
          </defs>
          <path d="M40 73V44" stroke="#C8CFA8" strokeWidth="4" strokeLinecap="round" />
          <path d="M38.2 50H41.8M38.2 56H41.8M38.2 62H41.8M38.2 68H41.8" stroke="#343D2D" strokeWidth="1.7" strokeLinecap="round" />
          <path
            d="M40 58C31 48 18 36 16 21C15 13 24 10 32 16C36 19 38 23 40 26C42 23 44 19 48 16C56 10 65 13 64 21C62 36 49 48 40 58Z"
            fill={`url(#${uid}-alo-g)`}
          />
          <path d="M40 25V55" stroke="#D8ECD4" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M40 27L24 17M40 27L56 17M40 36L23 28M40 36L57 28M40 45L29 40M40 45L51 40"
            stroke="#CBE4C6"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )

    case 'begonia':
      // Begonia Maculata: asymmetric angel-wing olive-green leaves with crisp silver polka dots & burgundy underside
      return (
        <>
          <path d="M38 72C38 59 40 48 42 36" stroke="#5A3038" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M38 52C25 50 15 41 14 29C22 25 32 30 39 40Z" fill="#7D2A3B" />
          <path
            d="M42 13C55 12 65 23 62 38C59 51 48 61 36 62C30 56 30 43 34 32C36 24 38 16 42 13Z"
            fill="#2E6B4B"
          />
          <path d="M41 18C44 33 43 46 37 59" stroke="#68A880" strokeWidth="1.6" strokeLinecap="round" />
          {[
            [45, 21], [54, 21], [50, 29], [57, 32],
            [45, 38], [53, 41], [42, 48], [48, 51],
            [36, 40], [38, 30],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 2.4 : 1.9} fill="#E6F2EC" />
          ))}
        </>
      )

    case 'ceropegia':
      // Ceropegia woodii (Chaîne de cœurs): trailing burgundy vines strung with marbled heart-shaped leaves
      return (
        <>
          <path d="M18 11H62" stroke="#B68B66" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <path d="M26 11C23 28 27 46 22 68" stroke="#7A3E52" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M41 11C44 29 38 49 43 72" stroke="#7A3E52" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M55 11C52 27 57 44 53 66" stroke="#7A3E52" strokeWidth="1.6" strokeLinecap="round" />
          {[
            [24, 21], [25, 37], [23, 54],
            [42, 19], [41, 35], [40, 51], [42, 65],
            [54, 23], [55, 39], [54, 55],
          ].map(([x, y], idx) => (
            <g key={idx} transform={`translate(${x} ${y})`}>
              <path d="M-1 0C-5 -4 -10 -1 -8 4C-6 7 -2 8 -1 5Z" fill="#2F6A52" />
              <path d="M1 0C5 -4 10 -1 8 4C6 7 2 8 1 5Z" fill="#3E8064" />
              <circle cx="-4.5" cy="2.5" r="1.2" fill="#CFE6D8" opacity="0.8" />
              <circle cx="4.5" cy="2.5" r="1.2" fill="#CFE6D8" opacity="0.8" />
            </g>
          ))}
        </>
      )

    case 'strelitzia':
      // Strelitzia nicolai (Oiseau de paradis): majestic tall paddle-shaped tropical banana-like leaves
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-str-g`} x1="20" y1="10" x2="62" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34825C" />
              <stop offset="100%" stopColor="#1B4D38" />
            </linearGradient>
          </defs>
          <ellipse cx="40" cy="72" rx="14" ry="3" fill="#E3D7C3" />
          <path d="M40 71L25 39M40 71V26M40 71L55 37" stroke="#245C43" strokeWidth="3" strokeLinecap="round" />
          <path d="M25 42C14 36 10 22 17 13C26 17 31 28 28 40Z" fill="#2A6E4E" />
          <path d="M18 16L26 39" stroke="#8AC5A2" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M55 40C66 34 70 20 63 11C54 15 49 26 52 38Z" fill="#398A62" />
          <path d="M62 14L54 37" stroke="#9AD1B0" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M40 46C31 38 30 19 40 7C50 19 49 38 40 46Z" fill={`url(#${uid}-str-g)`} />
          <path d="M40 10V44" stroke="#A7DAB9" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )

    case 'crassula':
      // Crassula ovata (Arbre de jade): miniature woody trunk + plump glossy oval jade leaves edged in warm red
      return (
        <>
          <ellipse cx="40" cy="71" rx="15" ry="3" fill="#E3D7C3" />
          <path d="M40 70V48M40 52L27 40M40 48L53 38M40 48L40 31" stroke="#7A5A43" strokeWidth="4.4" strokeLinecap="round" />
          {[
            [21, 37, -30], [31, 34, 15], [25, 45, -10],
            [35, 25, -20], [45, 25, 20], [40, 18, 0],
            [50, 33, -15], [59, 36, 30], [54, 44, 10],
          ].map(([cx, cy, rot], idx) => (
            <g key={idx} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <ellipse cx="0" cy="0" rx="6.2" ry="8.2" fill="#B54B3E" opacity="0.55" />
              <ellipse cx="0" cy="0" rx="5.4" ry="7.4" fill={idx % 2 === 0 ? '#3E8B5F' : '#2E724D'} />
              <ellipse cx="-1.5" cy="-2.2" rx="1.6" ry="2.8" fill="#8FD1A7" opacity="0.55" />
            </g>
          ))}
        </>
      )

    case 'peperomia':
      // Peperomia argyreia (Pastèque): shield-shaped rounded leaves with crisp dark-green & silver watermelon stripes
      return (
        <>
          <path d="M40 72C36 60 30 51 25 42M40 72C44 60 50 51 55 43M40 72V36" stroke="#9C4348" strokeWidth="2.4" strokeLinecap="round" />
          <g transform="translate(24 41) rotate(-18)">
            <ellipse cx="0" cy="0" rx="12" ry="15" fill="#1F593E" />
            <path d="M-4 -13C-9 -4 -9 6 -4 13M4 -13C9 -4 9 6 4 13M0 -14V14" stroke="#BFE2CE" strokeWidth="2.3" strokeLinecap="round" opacity="0.85" />
          </g>
          <g transform="translate(56 42) rotate(18)">
            <ellipse cx="0" cy="0" rx="12" ry="15" fill="#236345" />
            <path d="M-4 -13C-9 -4 -9 6 -4 13M4 -13C9 -4 9 6 4 13M0 -14V14" stroke="#BFE2CE" strokeWidth="2.3" strokeLinecap="round" opacity="0.85" />
          </g>
          <g transform="translate(40 31)">
            <path d="M0 -19C11 -18 18 -6 17 7C16 15 9 20 0 20C-9 20 -16 15 -17 7C-18 -6 -11 -18 0 -19Z" fill="#1B5238" />
            <path d="M0 -17V18M-6 -15C-12 -5 -12 7 -6 17M6 -15C12 -5 12 7 6 17" stroke="#D1EFE0" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
            <circle cx="0" cy="4" r="2.1" fill="#A64E53" />
          </g>
        </>
      )

    case 'generic':
    default:
      // Polished herbarium terracotta pot with balanced botanical leaves & veins
      return (
        <>
          <defs>
            <linearGradient id={`${uid}-gen-pot`} x1="25" y1="53" x2="55" y2="73" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D1885E" />
              <stop offset="100%" stopColor="#A34924" />
            </linearGradient>
            <linearGradient id={`${uid}-gen-leaf`} x1="20" y1="12" x2="60" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#387F61" />
              <stop offset="100%" stopColor="#1D4E3D" />
            </linearGradient>
          </defs>
          {/* Main stem & side shoot */}
          <path d="M40 54V22" stroke="#1F4E3D" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 42C36 37 32 34 27 30" stroke="#28634B" strokeWidth="2.1" strokeLinecap="round" />
          {/* Left balanced botanical leaf */}
          <path d="M39 40C25 40 16 31 17 18C30 17 40 26 39 40Z" fill="#46896B" />
          <path d="M38 38C31 32 25 26 20 20" stroke="#B6DBC4" strokeWidth="1.4" strokeLinecap="round" />
          {/* Right balanced botanical leaf */}
          <path d="M41 34C55 33 64 24 62 11C49 12 40 21 41 34Z" fill={`url(#${uid}-gen-leaf)`} />
          <path d="M42 32C49 26 55 20 59 14" stroke="#A6D4B9" strokeWidth="1.4" strokeLinecap="round" />
          {/* Small top shoot leaf */}
          <path d="M40 24C36 18 37 11 41 8C45 12 44 19 40 24Z" fill="#2A6D51" />
          {/* Terracotta pot */}
          <path d="M27 54H53L49 72H31L27 54Z" fill={`url(#${uid}-gen-pot)`} />
          <rect x="25" y="51" width="30" height="4.8" rx="2.4" fill="#DC9871" />
        </>
      )
  }
}

/**
 * Original bespoke botanical illustrations inspired by editorial herbarium plates,
 * rendered cleanly in layered SVG with collision-free useId() <defs> prefixes.
 */
export const BotanicalLeafArtwork = memo(function BotanicalLeafArtwork({
  kind,
  size = 64,
}: LeafArtworkProps) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '') || 'art'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {renderArtworkLayers(kind, uid)}
    </svg>
  )
})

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
