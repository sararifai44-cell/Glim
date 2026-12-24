
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { LazyMotion, domAnimation } from 'framer-motion'
import { giftData } from './data/giftData'

import IntroScreen from './components/IntroScreen'
import Navigation from './components/Navigation'
import Hero from './components/Hero'

import { SectionDivider } from './components/SectionWrapper'

/* Below-the-fold chapters are code-split so the first paint only ships the
   intro + hero. Each chunk is fetched when the page is idle (or on demand),
   so scrolling into a section never waits for it. */
const loadStory = () => import('./components/Story')
const loadGallery = () => import('./components/Gallery')
const loadLetters = () => import('./components/Letters')
const loadQuiz = () => import('./components/Quiz')
const loadMusic = () => import('./components/Music')
const loadBirthdayCake = () => import('./components/BirthdayCakeSurprise')
const loadFinal = () => import('./components/Final')

const Story = lazy(loadStory)
const Gallery = lazy(loadGallery)
const Letters = lazy(loadLetters)
const Quiz = lazy(loadQuiz)
const Music = lazy(loadMusic)
const BirthdayCakeSurprise = lazy(loadBirthdayCake)
const Final = lazy(loadFinal)

function themeVars(theme) {
  return {
    '--c-ink': theme.ink,
    '--c-ink-soft': theme.inkSoft,
    '--c-ivory': theme.ivory,
    '--c-cream': theme.cream,
    '--c-rose': theme.rose,
    '--c-rose-soft': theme.roseSoft,
    '--c-gold': theme.gold,
    '--c-wine': theme.wine,
  }
}

const SECTION_ORDER = [
  'hero',
  'story',
  'gallery',
  'letters',
  'quiz',
  'music',
  'birthdayCake',
  'final',
]

export default function App() {
  const gift = giftData

  const [introOpened, setIntroOpened] = useState(
    !gift.intro?.enabled
  )

  const sections = useMemo(
    () =>
      SECTION_ORDER
        .filter((id) => gift.sections[id])
        .map((id) => ({ id, key: `section-${id}` })),
    [gift.sections],
  )

  // Page scroll lock while intro is visible
  useEffect(() => {
    if (!gift.intro?.enabled || introOpened) {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
      window.scrollTo(0, 0)
      return
    }

    // Always start at the top
    window.scrollTo(0, 0)

    const html = document.documentElement
    const body = document.body

    const previousHtmlOverflow = html.style.overflow
    const previousBodyOverflow = body.style.overflow
    const previousOverscroll = html.style.overscrollBehavior

    // Lock scrolling
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    html.style.overscrollBehavior = 'none'

    return () => {
      html.style.overflow = previousHtmlOverflow
      body.style.overflow = previousBodyOverflow
      html.style.overscrollBehavior = previousOverscroll
    }
  }, [introOpened, gift.intro?.enabled])

  useEffect(() => {
    document.title = gift.siteTitle
  }, [gift.siteTitle])

  /* Warm the code-split chapters while the browser is idle so the first
     scroll into each section is instant (and never waits on the network). */
  useEffect(() => {
    const loaders = [
      loadStory,
      loadGallery,
      loadLetters,
      loadQuiz,
      loadMusic,
      loadBirthdayCake,
      loadFinal,
    ].filter((_, i) => {
      const ids = ['story', 'gallery', 'letters', 'quiz', 'music', 'birthdayCake', 'final']
      return gift.sections[ids[i]]
    })

    let cancelled = false
    let timer = null

    const warm = () => {
      if (cancelled) return
      loaders.forEach((load) => {
        load().catch(() => {})
      })
    }

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 2500 })
      return () => {
        cancelled = true
        window.cancelIdleCallback?.(id)
      }
    }

    timer = window.setTimeout(warm, 1200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [gift.sections])

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleIntroOpen = useCallback(() => {
    setIntroOpened(true)
  }, [])

  const has = (id) => Boolean(gift.sections[id])

  return (
    <LazyMotion features={domAnimation}>
    <div
      className="grain relative min-h-screen bg-ivory"
      style={themeVars(gift.theme)}
    >
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-[0.65rem] focus:uppercase focus:tracking-[0.25em] focus:text-ivory"
      >
        انتقل للمحتوى
      </a>

      <main>
        {has('hero') && (
          <Hero
            hero={gift.hero}
            monogram={gift.navigation.monogram}
          />
        )}

        <Suspense fallback={null}>
          {has('story') && <Story story={gift.story} />}

          {has('gallery') && <Gallery gallery={gift.gallery} />}

          {has('letters') && <Letters letters={gift.letters} />}

          {has('quiz') && gift.quiz?.questions?.length > 0 && (
            <Quiz quiz={gift.quiz} />
          )}

          {has('quiz') && has('music') && (
            <SectionDivider tone="cream" />
          )}

          {has('music') && <Music music={gift.music} />}

          {has('birthdayCake') && (
            <BirthdayCakeSurprise cake={gift.birthdayCake} />
          )}

          {has('birthdayCake') && has('final') && (
            <SectionDivider tone="cream" />
          )}

          {has('final') && (
            <Final
              final={gift.final}
              monogram={gift.navigation.monogram}
              onReplay={handleReplay}
              recipient={gift.recipient}
              sender={gift.sender}
              certificate={gift.certificate}
            />
          )}
        </Suspense>
      </main>

      <Navigation
        sections={sections}
        monogram={gift.navigation.monogram}
        labels={gift.navigation.labels}
        visible={true}
      />

      {!introOpened && gift.intro?.enabled && (
        <IntroScreen
          gift={gift}
          onOpen={handleIntroOpen}
        />
      )}
    </div>
    </LazyMotion>
  )
}