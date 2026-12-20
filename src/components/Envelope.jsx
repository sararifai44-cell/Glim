import { motion } from 'framer-motion'

/**
 * The gift envelope: wax-sealed flap that folds back, a photo card that
 * slides out, and a pocket in front. `open` drives the whole sequence.
 */
export default function Envelope({ coverImage, coverAlt, sealLetter, signatureText, open }) {
  return (
    <motion.div
      className="preserve-3d relative mx-auto aspect-[4/5] w-full"
      animate={open ? { y: -14 } : { y: [0, -6, 0] }}
      transition={open ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] } : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* envelope back */}
      <div className="absolute inset-0 rounded-[8px] bg-[#e9dccb] shadow-[0_40px_60px_-30px_rgba(44,26,23,0.45)]" />

      {/* flap (folds back on X axis) */}
      <motion.div
        className="preserve-3d absolute left-0 top-0 z-20 w-full origin-top"
        animate={open ? { rotateX: -175 } : { rotateX: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: open ? 0.15 : 0 }}
      >
        <div
          className="backface-hidden relative aspect-[4/2.6] w-full"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            background: 'linear-gradient(180deg, #d9c6ae 0%, #cbb398 100%)',
          }}
        >
          <motion.div
            className="absolute left-1/2 top-[56%] flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-wine font-serif text-2xl italic text-ivory shadow-[0_6px_14px_rgba(44,26,23,0.4)]"
            animate={open ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {sealLetter}
          </motion.div>
        </div>
      </motion.div>

      {/* card sliding out */}
      <motion.div
        className="absolute inset-x-6 top-8 z-10 overflow-hidden rounded-[4px] bg-ivory shadow-[0_16px_30px_-14px_rgba(44,26,23,0.4)]"
        animate={open ? { y: -86, rotate: -2 } : { y: 12, rotate: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: open ? 0.55 : 0 }}
      >
        <img src={coverImage} alt={coverAlt} className="aspect-[4/5] w-full object-cover" />
      </motion.div>

      {/* envelope front pocket */}
      <div
        className="absolute inset-0 z-30 rounded-[8px]"
        style={{
          background: 'linear-gradient(160deg, #f3e9da 0%, #e4d2bb 48%, #d8c2a6 100%)',
          clipPath: 'polygon(0 28%, 50% 58%, 100% 28%, 100% 100%, 0 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          clipPath: 'polygon(0 100%, 50% 58%, 100% 100%)',
          background: 'linear-gradient(180deg, rgba(44,26,23,0.06) 0%, rgba(255,255,255,0.18) 100%)',
        }}
      />

      {/* signature on the pocket */}
      <motion.p
        className="absolute bottom-5 left-1/2 z-40 w-full -translate-x-1/2 px-4 text-center font-serif text-lg italic text-ink-soft/80"
        animate={open ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {signatureText}
      </motion.p>
    </motion.div>
  )
}
