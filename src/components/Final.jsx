
import { m } from 'framer-motion'
import { RotateCcw, Heart } from 'lucide-react'
import { EASE, viewportSoft } from '../utils/motion'
import SectionWrapper from './SectionWrapper'

/* Polaroid tilt per photo — like prints dropped on a table. */
const TILTS = [-4, 3]

/** Polaroid-style photo frame that straightens on hover. */
function Polaroid({ img, index }) {
  const tilt = TILTS[index % TILTS.length]

  return (
    <m.figure
      initial={{ opacity: 0, y: 28, rotate: tilt * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={{ rotate: 0, y: -8, transition: { duration: 0.35 } }}
      viewport={viewportSoft}
      transition={{ duration: 0.8, ease: EASE, delay: 0.1 + index * 0.1 }}
      className="group relative bg-ivory p-2.5 pb-3 shadow-[0_2px_4px_rgba(44,26,23,0.12),0_24px_44px_-22px_rgba(44,26,23,0.5)] sm:p-3 sm:pb-4"
    >
      <div className="overflow-hidden bg-cream">
        <img
          src={img.src}
          alt={img.alt}
          width={800}
          height={600}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>

      {/* washi tape holding the print */}
      <span
        aria-hidden="true"
        className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 -rotate-3 bg-rose-soft/70 shadow-[0_2px_4px_rgba(44,26,23,0.1)]"
      />
    </m.figure>
  )
}

/** Chapter Seven — the closing letter, replay and footer. */
export default function Final({ final, monogram, onReplay }) {
  const paragraphs = (final.message ?? []).slice(0, 2)
  const closingQuote =
    final.closingQuote ?? 'Every chapter with you is my favorite.'

  return (
    <SectionWrapper
      id="final"
      tone="ivory"
      className="overflow-hidden py-12 sm:py-16 lg:py-20"
      bleed
    >
      {/* Soft theme washes */}
      <div className="pointer-events-none absolute -left-28 top-10 h-96 w-96 rounded-full bg-rose-soft/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-gold/15 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream/70 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSoft}
            transition={{ duration: 0.8, ease: EASE }}
            className="serif-display text-[2.4rem] leading-tight text-ink sm:text-5xl lg:text-[4rem]"
          >
            {final.title}
          </m.h2>

          {/* Heart divider */}
          <m.div
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={viewportSoft}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
            className="mt-4 flex w-fit items-center gap-3 text-gold/70"
          >
            <span className="h-px w-14 bg-current" />
            <Heart size={12} className="fill-rose text-rose" />
            <span className="h-px w-14 bg-current" />
          </m.div>

          {/* Letter paragraphs */}
          <div className="mt-5 space-y-3.5">
            {paragraphs.map((p, i) => (
              <m.p
                key={i}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportSoft}
                transition={{ duration: 0.8, ease: EASE, delay: 0.08 + i * 0.1 }}
                className="mx-auto max-w-xl font-serif text-lg leading-relaxed text-ink-soft sm:text-2xl"
              >
                {p}
              </m.p>
            ))}
          </div>
        </div>

        {/* Photo strip */}
        <div className="mx-auto mt-8 grid w-full max-w-2xl grid-cols-2 gap-5 sm:mt-10 sm:gap-8">
          {(final.images ?? []).map((img, i) => (
            <Polaroid key={img.src} img={img} index={i} />
          ))}
        </div>

        {/* Luxurious English closing line */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportSoft}
          transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
          dir="ltr"
          className="mx-auto mt-10 max-w-2xl px-4 text-center sm:mt-12"
        >
          <p
            style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
            className="text-3xl font-light italic tracking-[0.04em] text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            “{closingQuote}”
          </p>
        </m.div>

        {/* Replay + footer */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportSoft}
          transition={{ duration: 0.8, ease: EASE, delay: 0.16 }}
          className="mt-9 flex flex-col items-center gap-5 sm:mt-11"
        >
          <button
            type="button"
            onClick={onReplay}
            className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-wine px-8 py-4 text-sm font-medium text-ivory shadow-[0_18px_34px_-18px_rgba(90,31,46,0.75)] transition-colors hover:bg-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            <RotateCcw
              size={16}
              strokeWidth={1.8}
              className="transition-transform duration-500 group-hover:-rotate-180"
            />
            {final.replayLabel}
          </button>

          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-4 text-gold/60" aria-hidden="true">
              <span className="h-px w-10 bg-current" />
              <span className="font-serif text-2xl italic text-gold">{monogram}</span>
              <span className="h-px w-10 bg-current" />
            </div>
            <p className="eyebrow text-[0.56rem] text-ink-soft/60">{final.footerNote}</p>
          </div>
        </m.div>
      </div>
    </SectionWrapper>
  )
}
