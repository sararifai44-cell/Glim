import { shade } from '../utils/confetti'
import { candleAnchors } from '../hooks/useCakeCelebration'
import Candle from './Candle'

/** Shared gradients + clip paths. */
function CakeDefs({ c }) {
  return (
    <defs>
      <linearGradient id="cake-sponge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={shade(c.sponge, -30)} />
        <stop offset="0.3" stopColor={shade(c.sponge, 16)} />
        <stop offset="0.62" stopColor={c.sponge} />
        <stop offset="1" stopColor={shade(c.sponge, -34)} />
      </linearGradient>
      <linearGradient id="cake-frost" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={shade(c.frosting, -20)} />
        <stop offset="0.45" stopColor={c.frosting} />
        <stop offset="1" stopColor={shade(c.frosting, -14)} />
      </linearGradient>
      <linearGradient id="cake-plate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(c.plate, 16)} />
        <stop offset="1" stopColor={shade(c.plate, -24)} />
      </linearGradient>
      <radialGradient id="cake-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={c.flame} stopOpacity="0.9" />
        <stop offset="0.45" stopColor={c.flame} stopOpacity="0.3" />
        <stop offset="1" stopColor={c.flame} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cake-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#2c1a17" stopOpacity="0.36" />
        <stop offset="1" stopColor="#2c1a17" stopOpacity="0" />
      </radialGradient>
      <clipPath id="cake-body">
        <rect x="78" y="252" width="244" height="108" rx="10" />
      </clipPath>
      <clipPath id="cake-top">
        <rect x="118" y="176" width="164" height="72" rx="10" />
      </clipPath>
    </defs>
  )
}

/** Plate, contact shadow and the two sponge tiers with filling. */
function CakeBody({ c }) {
  const lines = [276, 292, 312, 330, 348]
  return (
    <>
      <ellipse cx="200" cy="372" rx="172" ry="20" fill="url(#cake-shadow)" />
      <ellipse cx="200" cy="362" rx="142" ry="17" fill="url(#cake-plate)" />
      <ellipse cx="200" cy="358" rx="120" ry="11" fill={shade(c.plate, 10)} />
      <ellipse cx="200" cy="358" rx="120" ry="11" fill="none" stroke={shade(c.plate, -32)} strokeWidth="1.2" opacity="0.5" />

      {/* lower tier */}
      <rect x="78" y="252" width="244" height="108" rx="10" fill="url(#cake-sponge)" />
      <g clipPath="url(#cake-body)" opacity="0.16">
        {lines.map((y) => (
          <line key={y} x1="84" x2="316" y1={y} y2={y} stroke={shade(c.sponge, -55)} strokeWidth="1.2" />
        ))}
      </g>
      <path
        d="M78 318 C110 327 136 311 166 319 C196 327 222 310 254 318 C280 325 300 317 322 322 L322 331 C300 327 280 335 254 328 C222 320 196 337 166 329 C136 321 110 337 78 328 Z"
        fill={c.filling}
      />
      <path
        d="M78 318 C110 327 136 311 166 319 C196 327 222 310 254 318 C280 325 300 317 322 322"
        fill="none"
        stroke={shade(c.filling, 36)}
        strokeWidth="1.6"
        opacity="0.6"
      />

      {/* upper tier */}
      <rect x="118" y="176" width="164" height="72" rx="10" fill="url(#cake-sponge)" />
      <g clipPath="url(#cake-top)" opacity="0.16">
        {[208, 226].map((y) => (
          <line key={y} x1="122" x2="278" y1={y} y2={y} stroke={shade(c.sponge, -55)} strokeWidth="1.2" />
        ))}
      </g>
    </>
  )
}


/** Frosting drips, pearl borders, berries and piped swirls. */
function CakeDecor({ c }) {
  const lowerPearls = Array.from({ length: 13 }, (_, i) => 92 + i * 18)
  const berries = [138, 160, 182, 218, 240, 262]
  const pearlsTop = [128, 152, 248, 272]
  return (
    <>
      {/* lower tier: pearl border along the base */}
      {lowerPearls.map((cx) => (
        <circle key={cx} cx={cx} cy={352} r="4.6" fill={c.frosting} />
      ))}
      {lowerPearls.map((cx) => (
        <circle key={`h${cx}`} cx={cx - 1.5} cy={350.3} r="1.5" fill="#fff" opacity="0.75" />
      ))}

      {/* lower tier: thick frosting cap with soft drips */}
      <path
        d="M68 240 H332 V266 C328 282 316 284 312 268 C308 280 294 282 290 268 C284 286 270 290 266 272 C260 286 246 286 242 272 C236 292 216 294 212 274 C206 288 192 288 188 274 C180 294 162 292 158 272 C150 286 136 286 132 270 C124 288 104 288 100 268 C94 280 80 280 76 266 Z"
        fill="url(#cake-frost)"
      />
      <path d="M68 240 H332 V249 C300 255 260 251 228 255 C190 259 150 253 110 255 C94 255 80 253 68 251 Z" fill="#fff" opacity="0.38" />

      {/* berries resting on the lower cap */}
      {berries.map((cx, i) => (
        <g key={cx}>
          <circle cx={cx} cy={250} r={i % 2 ? 5.6 : 6.4} fill={i % 2 ? c.filling : shade(c.filling, -26)} />
          <circle cx={cx - 1.9} cy={248} r="1.7" fill="#fff" opacity="0.55" />
        </g>
      ))}

      {/* upper tier: frosting cap with drips */}
      <path
        d="M110 168 H290 V192 C286 205 274 205 271 192 C267 203 255 205 252 192 C246 209 234 209 230 195 C224 205 212 207 208 195 C200 212 184 212 180 195 C174 207 162 207 158 195 C152 210 138 210 134 195 C128 207 116 207 114 195 C112 199 110 197 110 192 Z"
        fill="url(#cake-frost)"
      />
      <ellipse cx="200" cy="168" rx="90" ry="13" fill={shade(c.frosting, 8)} />
      <ellipse cx="200" cy="168" rx="90" ry="13" fill="none" stroke={shade(c.frosting, -26)} strokeWidth="1.4" opacity="0.55" />

      {/* piped swirls around the candle bed */}
      {pearlsTop.map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={165} rx="10" ry="5.2" fill={shade(c.frosting, 12)} />
          <ellipse cx={cx - 3} cy={163.6} rx="4" ry="1.8" fill="#fff" opacity="0.7" />
        </g>
      ))}
    </>
  )
}

/**
 * Illustrated two-tier birthday cake (400×420 viewBox).
 * Plain SVG gradients keep crisp edges at any size.
 * `blown[i] === true` puts candle i out (flame → smoke).
 */
export default function CakeSvg({ candles = 5, colors, blown = [], active = true }) {
  const count = Math.max(1, Math.min(12, Number(candles) || 5))
  const anchors = candleAnchors(count)
  const litCount = anchors.filter((_, i) => !blown[i]).length

  return (
    <svg
      viewBox="0 0 400 420"
      role="img"
      aria-label={
        litCount === 1
          ? 'كعكة عيد ميلاد وعليها شمعة واحدة شغّالة'
          : `كعكة عيد ميلاد وعليها ${litCount} شمعات شغّالين`
      }
      className="h-full w-full overflow-visible"
    >
      <CakeDefs c={colors} />
      <CakeBody c={colors} />
      <CakeDecor c={colors} />
      {anchors.map((a, i) => (
        <Candle
          key={i}
          x={a.x}
          index={i}
          colors={colors}
          lit={!blown[i]}
          delay={i * 0.18}
          active={active}
        />
      ))}
      {litCount > 0 && (
        <ellipse
          cx="200"
          cy="150"
          rx="150"
          ry="70"
          fill="url(#cake-glow)"
          opacity="0.35"
          style={{ mixBlendMode: 'screen' }}
        />
      )}
    </svg>
  )
}
