import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react'

const fmt = (s) => {
  if (!Number.isFinite(s) || s < 0) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${String(sec).padStart(2, '0')}`
}

/** Audio element + custom play/progress controls. Never autoplays. */
export default function MusicPlayer({ music, onPlayChange }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(music.startAt ?? 0)
  const [duration, setDuration] = useState(0)

  const setPlayingState = (next) => {
    setPlaying(next)
    onPlayChange?.(next)
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    setPlayingState(false)
    setTime(music.startAt ?? 0)
    audio.currentTime = music.startAt ?? 0
  }, [music.src, music.startAt])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      return
    }
    try {
      await audio.play()
    } catch {
      setPlayingState(false)
    }
  }

  const jump = (delta) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    const next = Math.min(duration, Math.max(0, (audio.currentTime || 0) + delta))
    audio.currentTime = next
    setTime(next)
  }

  const onLoaded = () => {
    const audio = audioRef.current
    if (!audio) return
    const dur = Number.isFinite(audio.duration) ? audio.duration : 0
    setDuration(dur)
    if (music.startAt) {
      const start = Math.min(music.startAt, dur || music.startAt)
      audio.currentTime = start
      setTime(start)
    }
  }

  // RTL: starts on the right (0%) and fills leftward.
  const onSeek = (e) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (rect.right - e.clientX) / rect.width))
    const next = ratio * duration
    audio.currentTime = next
    setTime(next)
  }

  const onKeySeek = (e) => {
    if (e.key === 'ArrowLeft') jump(5)
    if (e.key === 'ArrowRight') jump(-5)
  }

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0

  return (
    <>
      <audio
        ref={audioRef}
        src={music.src}
        preload="metadata"
        onPlay={() => setPlayingState(true)}
        onPause={() => setPlayingState(false)}
        onEnded={() => {
          setPlayingState(false)
          setTime(0)
        }}
        onLoadedMetadata={onLoaded}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime || 0)}
      />

      {/* Timeline */}
      <div className="mt-8">
        <div
          role="slider"
          tabIndex={0}
          aria-label="تحريك الوقت"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${fmt(time)} من ${fmt(duration)}`}
          onClick={onSeek}
          onKeyDown={onKeySeek}
          className="group relative h-6 cursor-pointer focus:outline-none"
        >
          <span className="absolute left-0 right-0 top-1/2 block h-[3px] -translate-y-1/2 rounded-full bg-ink/12" />
          <span
            className="absolute right-0 top-1/2 block h-[3px] -translate-y-1/2 rounded-full bg-gold transition-[width] duration-200 ease-linear"
            style={{ width: `${progress}%` }}
          />
          <span
            className="absolute top-1/2 block h-3.5 w-3.5 translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/50 bg-wine shadow-[0_0_0_5px_rgba(176,141,87,0.18)] transition-transform duration-200 group-hover:scale-110"
            style={{ right: `${progress}%` }}
          />
        </div>

        <div
          className="mt-1.5 flex items-center justify-between text-[0.7rem] tracking-[0.16em] text-ink-soft/75"
          dir="rtl"
        >
          <span>{fmt(time)}</span>
          <span>{duration ? fmt(duration) : '--:--'}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 flex items-center justify-center gap-5 lg:justify-start">
        <button
          type="button"
          onClick={() => jump(-10)}
          aria-label="رجّع 10 ثواني"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gold/30 bg-ivory/70 text-ink-soft transition-colors hover:border-gold hover:text-wine"
        >
          <RotateCcw size={16} strokeWidth={1.6} />
        </button>

        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'وقّفي الموسيقى' : 'شغّلي الموسيقى'}
          aria-pressed={playing}
          className="group flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full bg-wine text-ivory shadow-[0_18px_34px_-16px_rgba(90,31,46,0.72)] ring-4 ring-gold/20 transition-all hover:bg-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {playing ? (
            <Pause size={21} strokeWidth={1.6} />
          ) : (
            <Play
              size={21}
              strokeWidth={1.6}
              className="translate-x-[1px] transition-transform group-hover:scale-110"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => jump(10)}
          aria-label="قدّم 10 ثواني"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gold/30 bg-ivory/70 text-ink-soft transition-colors hover:border-gold hover:text-wine"
        >
          <RotateCw size={16} strokeWidth={1.6} />
        </button>
      </div>
    </>
  )
}