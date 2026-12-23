
import { useCallback, useEffect, useMemo, useState } from 'react'
import { giftData } from './data/giftData'

import IntroScreen from './components/IntroScreen'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import Story from './components/Story'
import Gallery from './components/Gallery'
import Letters from './components/Letters'
import Quiz from './components/Quiz'
import Music from './components/Music'
import BirthdayCakeSurprise from './components/BirthdayCakeSurprise'
import Final from './components/Final'

import { SectionDivider } from './components/SectionWrapper'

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

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleIntroOpen = useCallback(() => {
    setIntroOpened(true)
  }, [])

  const has = (id) => Boolean(gift.sections[id])

  return (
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
  )
}