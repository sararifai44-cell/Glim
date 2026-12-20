
import { motion } from 'framer-motion'
import { EASE } from '../utils/motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

export default function RevealText({
  text,
  as: Tag = 'span',
  className = '',
  delay = 0,
  stagger = 0.075,
  once = true,
}) {
  const reduced = useReducedMotion()
  const words = String(text ?? '').split(' ')

  if (reduced) {
    return <Tag className={className}>{text}</Tag>
  }

  return (
    <Tag className={className}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="
            inline-block overflow-hidden
            pb-[0.12em] align-bottom
          "
        >
          <motion.span
            initial={{
              y: '110%',
              opacity: 0,
            }}
            whileInView={{
              y: '0%',
              opacity: 1,
            }}
            viewport={{
              once,
              amount: 0.4,
            }}
            transition={{
              duration: 0.9,
              ease: EASE,
              delay: delay + i * stagger,
            }}
            className="inline-block will-change-transform"
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
