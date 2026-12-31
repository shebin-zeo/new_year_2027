import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, MapPin, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'

const target = new Date(2027, 0, 1, 0, 0, 0)
const timeLeft = () => Math.max(0, target.getTime() - Date.now())

type Props = { onCard: () => void; onNewYear: (arrived: boolean) => void; reducedMotion: boolean }

export default function HeroCountdown({ onCard, onNewYear, reducedMotion }: Props) {
  const [remaining, setRemaining] = useState(timeLeft)
  const arrived = remaining === 0

  useEffect(() => {
    onNewYear(arrived)
    const interval = window.setInterval(() => setRemaining(timeLeft()), 250)
    return () => window.clearInterval(interval)
  }, [arrived, onNewYear])

  const seconds = Math.ceil(remaining / 1000)
  const units = [
    { label: 'DAYS', value: Math.floor(seconds / 86400) },
    { label: 'HOURS', value: Math.floor((seconds % 86400) / 3600) },
    { label: 'MINUTES', value: Math.floor((seconds % 3600) / 60) },
    { label: 'SECONDS', value: seconds % 60 },
  ]
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_', ' ')
  const enter = { initial: { opacity: 0, y: reducedMotion ? 0 : 25 }, animate: { opacity: 1, y: 0 } }
  const entrance = (delay: number, duration: number) => reducedMotion ? { duration: 0 } : { delay, duration }

  return <section id="home" className="hero section-shell">
    <div className="hero-noise" aria-hidden="true" />
    <div className="hero-content">
      <motion.div {...enter} transition={entrance(.08, .7)} className="eyebrow"><span className="eyebrow-line" /> AN INVITATION TO BEGIN AGAIN <span className="eyebrow-line" /></motion.div>
      <motion.h1 {...enter} transition={entrance(.16, .8)} className="hero-title">{arrived ? <>Happy New<br /><em>Year 2027<span className="gold-dot">!</span></em></> : <>The best is<br /><em>yet to come<span className="gold-dot">.</span></em></>}</motion.h1>
      <motion.p {...enter} transition={entrance(.27, .75)} className="hero-copy">{arrived ? 'The moment is here. Make a wish, hold it close, and step into everything waiting for you.' : 'One last breath. One beautiful beginning. Here’s to the moments we haven’t met yet.'}</motion.p>
      <motion.div {...enter} transition={entrance(.37, .75)} className="hero-actions">
        <button className="button button-gold magnetic" onClick={onCard}>Create a greeting <ArrowUpRight size={17} /></button>
        <button className="button button-text" onClick={() => document.getElementById('wish-wall')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })}>Explore wishes <ArrowDownRight size={17} /></button>
      </motion.div>
    </div>

    <motion.div {...enter} transition={entrance(.42, .8)} className="hero-art" aria-label="Decorative 2027 illustration">
      <div className="hero-art-scene">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
        <div className="orbit-spark spark-a" /><div className="orbit-spark spark-b" /><div className="orbit-spark spark-c" />
        <div className="year-glow" />
        <div className="hero-art-inner"><span className="art-small">A NEW CHAPTER</span><strong>2027</strong><span className="art-rule" /><span className="art-caption">Make it extraordinary</span></div>
        <div className="art-floating art-floating-top"><Sparkles size={14} /> MIDNIGHT MAGIC</div>
        <div className="art-floating art-floating-bottom">01 <span>/</span> 01 <span>/</span> 27</div>
      </div>
    </motion.div>

    <motion.div {...enter} transition={entrance(.55, .75)} className="countdown-wrap">
      <div className="countdown-head"><span><span className="live-dot" /> {arrived ? 'THE CELEBRATION IS HERE' : 'COUNTING DOWN TO MIDNIGHT'}</span><span className="countdown-zone"><MapPin size={13} /> YOUR LOCAL TIME · {zone.toUpperCase()}</span></div>
      <div className="countdown-main">
        <div className="countdown-grid" aria-live="off">{units.map((unit, index) => <div className="countdown-unit" key={unit.label}><strong className="tabular-nums">{String(unit.value).padStart(2, '0')}</strong><span>{unit.label}</span>{index < 3 && <i>:</i>}</div>)}</div>
      </div>
      <span className="sr-only" role="status" aria-live="polite">{arrived ? 'Happy New Year 2027!' : ''}</span>
    </motion.div>
    <div className="hero-bottom"><span>SCROLL TO CELEBRATE</span><span className="scroll-line" /><span className="tap-hint">✦ &nbsp; {arrived ? 'TAP ANYWHERE TO LIGHT UP THE SKY' : 'THE SKY OPENS AT MIDNIGHT'}</span><span>01 / 03</span></div>
  </section>
}
