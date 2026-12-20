
import { motion } from 'framer-motion'
import { EASE } from '../utils/motion'

export default function HeroArt({
  hero,
  reduced = false,
  imageY,
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#382a24]">

      {/* Main photograph */}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 1.12 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: reduced ? 0 : 1.8,
          ease: EASE,
        }}
        className="absolute inset-0"
      >
        <motion.img
          src={hero.portrait}
          alt={hero.portraitAlt || ''}
          draggable="false"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          style={reduced ? undefined : { y: imageY }}
          animate={
            reduced
              ? undefined
              : { scale: [1, 1.045, 1] }
          }
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="
            h-full w-full object-cover
            object-[center_45%]
          "
        />
      </motion.div>

      {/* Warm cinematic color */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          bg-[#38231c]/10 mix-blend-multiply
        "
      />

      {/* Soft cinematic lighting */}
      <motion.div
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : {
                opacity: [0.08, 0.22, 0.08],
                scale: [1, 1.12, 1],
              }
        }
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="
          pointer-events-none absolute
          -left-[20%] top-[12%]
          h-[60%] w-[70%]
          rounded-full bg-[#e9bd87]/25
          blur-[110px]
        "
      />

      {/* Film grain */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          opacity-[0.10] mix-blend-soft-light
          [background-image:radial-gradient(rgba(255,255,255,0.7)_0.5px,transparent_0.7px)]
          [background-size:4px_4px]
        "
      />

      {/* Floating star */}
      <motion.div
        animate={
          reduced
            ? undefined
            : {
                y: [0, -9, 0],
                rotate: [0, 12, -5, 0],
                opacity: [0.65, 1, 0.65],
              }
        }
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="
          absolute right-[8%] top-[22%]
          z-20 font-serif text-3xl
          text-[#f4d6a9]/80
          sm:right-[13%] sm:text-4xl
        "
      >
        ✳
      </motion.div>
    </div>
  )
}
