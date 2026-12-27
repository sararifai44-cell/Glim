
import { useState } from 'react'
import { m } from 'framer-motion'
import { EASE, viewportOnce } from '../utils/motion'
import SectionWrapper from './SectionWrapper'
import MusicPlayer from './MusicPlayer'

/** Chapter Six — an editorial music player with a vinyl record cover. */
export default function Music({ music }) {
  const [isPlaying, setIsPlaying] = useState(false)

  const quote = music.quote ?? 'Our favorite memory, pressed in sound'
  const englishTitle = music.titleEn ?? music.title ?? 'Our Melody'

  return (
    <SectionWrapper
      id="music"
      bleed
      className="relative overflow-hidden border-y border-gold/30 bg-gradient-to-b from-[#3d1620] via-[#4a1a26] to-[#32111a] py-20 text-ivory sm:py-28 lg:py-36"
    >
      {/* Romantic ambient glows */}
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-rose-soft/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">

          {/* Vinyl record cover */}
          <m.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.9, ease: EASE }}
            className="relative mx-auto aspect-square w-full max-w-[21rem] sm:max-w-[23rem]"
          >
            {/* Ambient glow behind vinyl */}
            <div
              className={`pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-opacity duration-700 ${
                isPlaying
                  ? 'bg-gold/30 opacity-100'
                  : 'bg-rose-soft/20 opacity-60'
              }`}
            />

            {/* Outer ivory/gold rim */}
            <div className="relative h-full w-full rounded-full border-[8px] border-ivory/90 bg-[#1b1412] p-2 shadow-[0_36px_70px_-28px_rgba(0,0,0,0.65)]">

              {/* Rotating vinyl */}
              <m.div
                animate={{ rotate: isPlaying ? 360 : 0 }}
                transition={
                  isPlaying
                    ? {
                        duration: 28,
                        repeat: Infinity,
                        ease: 'linear',
                      }
                    : {
                        duration: 0.8,
                        ease: EASE,
                      }
                }
                className="relative h-full w-full overflow-hidden rounded-full"
              >
                {/* Cover image */}
                <img
                  src={music.cover}
                  alt={englishTitle}
                  width={768}
                  height={768}
                  loading="eager"
                  decoding="async"
                  draggable="false"
                  className="absolute inset-0 block h-full w-full rounded-full object-cover object-center opacity-95"
                />

                {/* Vinyl grooves & sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 rounded-full"
                  style={{
                    background:
                      'repeating-radial-gradient(circle at center, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 4px), conic-gradient(from 135deg, transparent 0deg, rgba(255,244,224,0.14) 55deg, transparent 120deg, rgba(176,141,87,0.12) 230deg, transparent 360deg)',
                  }}
                />

                {/* Center label */}
                <div className="absolute left-1/2 top-1/2 z-20 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-wine shadow-inner">
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-gold/80 bg-ivory" />
                </div>
              </m.div>
            </div>
          </m.div>

          {/* Player column */}
          <m.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{
              duration: 0.9,
              ease: EASE,
              delay: 0.1,
            }}
            className="text-center lg:text-start"
          >
            {/* English title */}
            <h2
              dir="ltr"
              style={{
                fontFamily:
                  "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              }}
              className="mt-4 text-[2.5rem] font-light not-italic tracking-[0.08em] text-ivory sm:text-5xl lg:text-[3.5rem]"
            >
              {englishTitle}
            </h2>

            {/* Artist */}
            <div className="mt-3 flex items-center justify-center gap-2.5 lg:justify-start">
              <span
                className="h-px w-5 bg-gold/45"
                aria-hidden="true"
              />

              <p className="text-xs font-light tracking-[0.12em] text-ivory/75 sm:text-sm">
                {music.artist}
              </p>
            </div>

            {/* Subtitle */}
            <p
              dir="ltr"
              style={{
                fontFamily:
                  "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              }}
              className="mt-6 border-s border-gold/35 ps-4 text-lg font-light italic tracking-[0.03em] text-ivory/90 sm:text-xl"
            >
              “{quote}”
            </p>

            {/* Audio player */}
            <MusicPlayer
              music={music}
              onPlayChange={setIsPlaying}
            />
          </m.div>
        </div>
      </div>
    </SectionWrapper>
  )
}
