
import { useRef } from 'react'
import { m, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Sparkles } from 'lucide-react'
import { EASE } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import HeroArt from './HeroArt'

export default function Hero({ hero, monogram }) {
  const reduced = useReducedMotion()
  const ref = useRef(null)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '7%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])

  const lines = hero.headlineLines ?? []

  const initials = String(monogram || 'D & A')
    .split('&')
    .map((part) => part.trim())

  const enter = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduced ? 0 : 0.9,
      ease: EASE,
      delay: reduced ? 0 : delay,
    },
  })

  const handleEnterStory = () => {
    // The next chapter is code-split; if it is still streaming in, retry for
    // a few frames instead of doing nothing.
    let attempts = 0
    const scroll = () => {
      const nextSection =
        ref.current?.nextElementSibling || document.getElementById('story')

      if (nextSection) {
        nextSection.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        })
      } else if (attempts++ < 40) {
        requestAnimationFrame(scroll)
      }
    }
    requestAnimationFrame(scroll)
  }

  return (
    <section
      id="hero"
      ref={ref}
      aria-labelledby="hero-heading"
      className="
        relative isolate min-h-[100svh] overflow-hidden
        bg-[#251b19] p-3 sm:p-5 lg:p-7
      "
    >
      <div className="
        relative mx-auto min-h-[calc(100svh-24px)]
        w-full max-w-[1700px] overflow-hidden
        bg-[#342622]
        sm:min-h-[calc(100svh-40px)]
        lg:min-h-[calc(100svh-56px)]
      ">
        <HeroArt
          hero={hero}
          reduced={reduced}
          imageY={imageY}
        />

        {/* Cinematic overlays */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 z-10
            bg-gradient-to-b from-black/25
            via-black/5 to-black/65
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 z-10
            bg-gradient-to-r
            from-black/35 via-transparent to-transparent
          "
        />

        {/* Top details */}
        <m.div
          {...enter(0.5)}
          className="
            absolute left-5 right-5 top-5 z-30
            flex items-center justify-between
            text-white/85
            sm:left-9 sm:right-9 sm:top-9
            lg:left-14 lg:right-14 lg:top-12
          "
        >
          <div className="flex items-center gap-2">
            <span className="text-[9px] uppercase tracking-[0.22em] sm:text-[10px]">
              {hero.eyebrow}
            </span>
          </div>

          <span className="
            font-serif text-sm italic
            tracking-[0.12em] text-white/75
          ">
            GLIM
          </span>
        </m.div>

        {/* Main content */}
        <m.div
          style={reduced ? undefined : { y: textY }}
          className="
            absolute inset-x-0 bottom-0 z-20
            flex flex-col items-start
            px-6 pb-9 pt-28
            sm:px-10 sm:pb-12
            lg:px-16 lg:pb-16
          "
          dir="rtl"
        >
          <m.div
            {...enter(0.65)}
            className="mb-4 flex items-center gap-3"
          >
      
          </m.div>

          {/* Headline */}
          <h1
            id="hero-heading"
            className="
              serif-display max-w-[850px]
              text-[clamp(2.6rem,8.4vw,7rem)]
              leading-[1.13] tracking-[-0.025em]
              text-[#fff9f0]
              drop-shadow-[0_4px_20px_rgba(0,0,0,0.2)]
            "
          >
            {lines.map((line, index) => (
              <span
                key={`${line}-${index}`}
                className="block overflow-hidden pb-[0.08em]"
              >
                {line.split(' ').map((word, wordIndex) => (
                  <span
                    key={`${word}-${wordIndex}`}
                    className="
                      mr-[0.16em] inline-block
                      overflow-hidden pb-[0.08em] align-bottom
                    "
                  >
                    <m.span
                      initial={reduced ? false : { y: '110%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: reduced ? 0 : 0.95,
                        delay: reduced
                          ? 0
                          : 0.8 + index * 0.18 + wordIndex * 0.08,
                        ease: EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </m.span>
                  </span>
                ))}
              </span>
            ))}

            {hero.headlineAccent && (
              <span className="mt-1 block italic text-[#e8c59e]">
                {hero.headlineAccent.split(' ').map((word, index) => (
                  <span
                    key={`${word}-${index}`}
                    className="
                      mr-[0.14em] inline-block
                      overflow-hidden pb-[0.1em] align-bottom
                    "
                  >
                    <m.span
                      initial={reduced ? false : { y: '110%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: reduced ? 0 : 1,
                        delay: reduced ? 0 : 1.25 + index * 0.1,
                        ease: EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </m.span>
                  </span>
                ))}
              </span>
            )}
          </h1>

          {/* Subtitle and initials */}
          <m.div
            {...enter(1.7)}
            className="
              mt-5 flex w-full max-w-2xl
              flex-col gap-5
              sm:mt-7 sm:flex-row
              sm:items-end sm:justify-between
            "
          >
            <p className="
              max-w-md text-sm leading-[1.9]
              text-white/85 sm:text-base
            ">
              {hero.subtitle}
            </p>

            <div
              dir="ltr"
              className="
                flex shrink-0 items-center gap-2
                self-start sm:self-auto
              "
            >
              <span className="
                font-serif text-[1.8rem]
                italic tracking-wide text-[#e8c59e]
              ">
                {initials[0] || 'D'}
              </span>

              <span className="
                font-serif text-base italic
                text-[#e8c59e]/75
              ">
                &
              </span>

              <span className="
                font-serif text-[1.8rem]
                italic tracking-wide text-[#e8c59e]
              ">
                {initials[1] || 'A'}
              </span>

              <span className="
                ml-2 h-px w-9
                bg-[#e8c59e]/55
              " />
            </div>
          </m.div>

          {/* Centered button */}
          <m.button
            type="button"
            onClick={handleEnterStory}
            {...enter(1.9)}
            whileHover={reduced ? undefined : { y: -3 }}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            className="
              group mx-auto mt-8
              flex min-w-[190px]
              items-center justify-center
              rounded-full
              border border-[#f0d9b8]/65
              bg-[#f3dfc3] px-8 py-4
              text-xs font-medium tracking-[0.08em]
              text-[#38231f]
              shadow-[0_12px_35px_rgba(0,0,0,0.2)]
              transition-colors duration-500
              hover:bg-[#fff4e4]
            "
          >
            <span className="relative pb-1">
افتح هديتك
              <span className="
                absolute bottom-0 left-1/2
                h-px w-0 -translate-x-1/2
                bg-[#762b40]
                transition-all duration-500
                group-hover:w-full
              " />
            </span>
          </m.button>
        </m.div>

        {/* Scene number */}
        <div className="
          absolute right-5 top-1/2 z-30
          hidden -translate-y-1/2
          [writing-mode:vertical-rl]
          text-[9px] uppercase tracking-[0.3em]
          text-white/65
          sm:block sm:right-8
        ">
          THE BEGINNING OF US — 001
        </div>

        {/* Scroll hint */}
        <div className="
          absolute bottom-6 left-6 z-30
          hidden items-center gap-2
          text-white/65 sm:flex
        ">
          <ArrowDown size={13} />
          <span className="
            text-[9px] uppercase tracking-[0.2em]
          ">
            {hero.scrollLabel}
          </span>
        </div>
      </div>
    </section>
  )
}
