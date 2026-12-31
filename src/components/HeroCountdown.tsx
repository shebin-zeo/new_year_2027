import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, MapPin, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'

const target = new Date(2027, 0, 1, 0, 0, 0)
const timeLeft = () => Math.max(0, target.getTime() - Date.now())

type Props = { preview: boolean; onPreview: () => void; onCard: () => void; onNewYear: (arrived: boolean) => void; reducedMotion: boolean }

export default function HeroCountdown({ preview, onPreview, onCard, onNewYear, reducedMotion }: Props) {
  const [remaining, setRemaining] = useState(timeLeft)
  const arrived = remaining === 0

  useEffect(() => {
    onNewYear(arrived)
    const interval = window.setInterval(() => setRemaining(timeLeft()), 250)
    return () => window.clearInterval(interval)
  }, [arrived, onNewYear])

  const seconds = Math.floor(remaining / 1000)
  const units = [
    { label: 'DAYS', value: Math.floor(seconds / 86400) },
    { label: 'HOURS', value: Math.floor((seconds % 86400) / 3600) },
    { label: 'MINUTES', value: Math.floor((seconds % 3600) / 60) },
    { label: 'SECONDS', value: seconds % 60 },
  ]
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_', ' ')
  const enter = { initial: { opacity: 0, y: reducedMotion ? 0 : 25 }, animate: { opacity: 1, y: 0 } }

  return <section id="home" className="hero section-shell">
    <div className="hero-noise" aria-hidden="true" />
    <div className="hero-content">
      <motion.div {...enter} transition={{ delay: .08, duration: .7 }} className="eyebrow"><span className="eyebrow-line" /> AN INVITATION TO BEGIN AGAIN <span className="eyebrow-line" /></motion.div>
      <motion.h1 {...enter} transition={{ delay: .16, duration: .8 }} className="hero-title">{arrived || preview ? <>Happy New<br /><em>Year 2027<span className="gold-dot">!</span></em></> : <>The best is<br /><em>yet to come<span className="gold-dot">.</span></em></>}</motion.h1>
      <motion.p {...enter} transition={{ delay: .27, duration: .75 }} className="hero-copy">{arrived || preview ? 'The moment is here. Make a wish, hold it close, and step into everything waiting for you.' : 'One last breath. One beautiful beginning. Here’s to the moments we haven’t met yet.'}</motion.p>
      <motion.div {...enter} transition={{ delay: .37, duration: .75 }} className="hero-actions">
        <button className="button button-gold magnetic" onClick={onCard}>Create a greeting <ArrowUpRight size={17} /></button>
        <button className="button button-text" onClick={() => document.getElementById('wish-wall')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })}>Explore wishes <ArrowDownRight size={17} /></button>
      </motion.div>
    </div>

    <motion.div {...enter} transition={{ delay: .42, duration: .8 }} className="hero-art" aria-label="Decorative 2027 illustration">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
      <div className="orbit-spark spark-a" /><div className="orbit-spark spark-b" /><div className="orbit-spark spark-c" />
      <div className="year-glow" />
      <div className="hero-art-inner"><span className="art-small">A NEW CHAPTER</span><strong>2027</strong><span className="art-rule" /><span className="art-caption">Make it extraordinary</span></div>
      <div className="art-floating art-floating-top"><Sparkles size={14} /> MIDNIGHT MAGIC</div>
      <div className="art-floating art-floating-bottom">01 <span>/</span> 01 <span>/</span> 27</div>
    </motion.div>

    <motion.div {...enter} transition={{ delay: .55, duration: .75 }} className="countdown-wrap">
      <div className="countdown-head"><span><span className="live-dot" /> {arrived || preview ? 'THE CELEBRATION IS HERE' : 'COUNTING DOWN TO MIDNIGHT'}</span><span className="countdown-zone"><MapPin size={13} /> YOUR LOCAL TIME · {zone.toUpperCase()}</span></div>
      <div className="countdown-main">
        <div className="countdown-grid" aria-live="off">{units.map((unit, index) => <div className="countdown-unit" key={unit.label}><strong className="tabular-nums">{String(arrived || preview ? 0 : unit.value).padStart(2, '0')}</strong><span>{unit.label}</span>{index < 3 && <i>:</i>}</div>)}</div>
        <button className={`preview-button ${preview ? 'active' : ''}`} data-firework-skip onClick={onPreview} aria-pressed={preview}><Sparkles size={16} /> {preview ? 'End preview' : 'Preview celebration'}</button>
      </div>
    </motion.div>
    <div className="hero-bottom"><span>SCROLL TO CELEBRATE</span><span className="scroll-line" /><span className="tap-hint">✦ &nbsp; TAP ANYWHERE TO LIGHT UP THE SKY</span><span>01 / 03</span></div>
  </section>
}
