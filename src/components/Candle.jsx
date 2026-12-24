import { m } from 'framer-motion'
import { shade } from '../utils/confetti'

/** One candle (x = centre in the 400-wide viewBox): striped body, wick, flame or smoke. */
export default function Candle({ x, index, colors, lit, delay, active = true }) {
  const clipId = `cake-candle-${index}`
  const stripes = [156, 170, 184, 198]
  return (
    <g>
      <clipPath id={clipId}>
        <rect x={x - 3.5} y={148} width="7" height="54" rx="2.6" />
      </clipPath>
      <rect x={x - 3.5} y={148} width="7" height="54" rx="2.6" fill={colors.candle} />
      <g clipPath={`url(#${clipId})`}>
        {stripes.map((y) => (
          <rect
            key={y}
            x={x - 9}
            y={y}
            width="18"
            height="4.5"
            fill={colors.candleStripe}
            opacity="0.9"
            transform={`skewY(-22)`}
          />
        ))}
      </g>
      <ellipse cx={x} cy={148} rx="3.5" ry="1.6" fill={shade(colors.candle, 38)} />
      <rect x={x - 0.7} y={139} width="1.4" height="10" rx="0.7" fill="#3a2a22" />

      {lit ? (
        <g>
          <ellipse cx={x} cy={127} rx="28" ry="32" fill="url(#cake-glow)" opacity="0.8" />
          <m.g
            style={{ transformOrigin: `${x}px 140px` }}
            animate={
              active
                ? {
                    scaleY: [1, 1.09, 0.94, 1.05, 1],
                    scaleX: [1, 0.95, 1.04, 0.97, 1],
                    rotate: [-2.5, 2, -1.5, 2.5, 0],
                  }
                : undefined
            }
            transition={{ duration: 1.5 + (index % 3) * 0.25, repeat: Infinity, ease: 'easeInOut', delay }}
          >
            <path
              d={`M${x} 107 C${x + 9.5} 116 ${x + 9.5} 127 ${x} 137 C${x - 9.5} 127 ${x - 9.5} 116 ${x} 107 Z`}
              fill={colors.flame}
            />
            <path
              d={`M${x} 116 C${x + 4.6} 122 ${x + 4.6} 128 ${x} 135 C${x - 4.6} 128 ${x - 4.6} 122 ${x} 116 Z`}
              fill={colors.flameCore}
            />
          </m.g>
        </g>
      ) : (
        <g>
          <m.path
            d={`M${x} 138 C${x - 6} 132 ${x + 6} 126 ${x} 117`}
            fill="none"
            stroke="#c9b7a8"
            strokeWidth="1.4"
            strokeLinecap="round"
            initial={{ opacity: 0.7 }}
            animate={{ opacity: [0.6, 0.35, 0], y: [0, -6, -16] }}
            transition={{ duration: 2.6, ease: 'easeOut', delay }}
          />
          <m.path
            d={`M${x} 138 C${x + 5} 133 ${x - 4} 128 ${x + 2} 120`}
            fill="none"
            stroke="#d8c8bb"
            strokeWidth="1.1"
            strokeLinecap="round"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.45, 0], y: [0, -4, -12] }}
            transition={{ duration: 2.2, ease: 'easeOut', delay: delay + 0.5 }}
          />
        </g>
      )}
    </g>
  )
}
