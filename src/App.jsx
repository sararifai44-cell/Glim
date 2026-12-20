
import { useCallback, useEffect, useMemo, useState } from 'react'
import { giftData } from './data/giftData'
import { useLockBodyScroll } from './hooks/useLockBodyScroll'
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
  const [opened, setOpened] = useState(false)
  const [replayKey, setReplayKey] = useState(0)

  const sections = useMemo(
    () =>
      SECTION_ORDER
        .filter((id) => gift.sections[id])
        .map((id) => ({ id, key: `section-${id}` })),
    [gift.sections],
  )

  const visible = opened

  useLockBodyScroll(!opened)

  useEffect(() => {
    document.title = gift.siteTitle
  }, [gift.siteTitle])

  useEffect(() => {
    if (opened) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [opened, replayKey])

  const handleReplay = useCallback(() => {
    setOpened(false)
    setReplayKey((k) => k + 1)
  }, [])

  const has = (id) => Boolean(gift.sections[id])

  return (
    <div
      className="grain relative min-h-screen bg-ivory"
      style={themeVars(gift.theme)}
    >
      {!opened && (
        <IntroScreen
          key={replayKey}
          gift={gift}
          onOpen={() => setOpened(true)}
        />
      )}

      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-[0.65rem] focus:uppercase focus:tracking-[0.25em] focus:text-ivory"
      >
        انتقل للمحتوى
      </a>

      <main
        key={replayKey}
        className={opened ? '' : 'pointer-events-none select-none'}
        aria-hidden={!opened}
      >
        {has('hero') && (
          <Hero hero={gift.hero} monogram={gift.navigation.monogram} />
        )}

        {has('story') && <Story story={gift.story} />}

        {has('gallery') && <Gallery gallery={gift.gallery} />}

        {has('letters') && <Letters letters={gift.letters} />}

        {has('quiz') && gift.quiz?.questions?.length > 0 && (
          <Quiz quiz={gift.quiz} />
        )}

        {has('quiz') && has('music') && <SectionDivider tone="cream" />}

        {has('music') && <Music music={gift.music} />}

        {has('birthdayCake') && (
          <BirthdayCakeSurprise cake={gift.birthdayCake} />
        )}

        {has('birthdayCake') && has('final') && <SectionDivider tone="cream" />}

        {has('final') && (
          <Final
            final={gift.final}
            monogram={gift.navigation.monogram}
            onReplay={handleReplay}
          />
        )}
      </main>

      <Navigation
        key={`nav-${replayKey}`}
        sections={sections}
        monogram={gift.navigation.monogram}
        labels={gift.navigation.labels}
        visible={visible}
      />
    </div>
  )
}
