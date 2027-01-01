import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Menu, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import FireworksCanvas from './components/FireworksCanvas'
import HeroCountdown from './components/HeroCountdown'
import WishWall from './components/WishWall'
import GreetingCardModal from './components/GreetingCardModal'
import TimeCapsule from './components/TimeCapsule'
import { useStoredState } from './lib/storage'
import { useFireworksAudio } from './hooks/useFireworksAudio'

function App() {
  const reducedMotion = Boolean(useReducedMotion())
  const [arrived, setArrived] = useState(() => Date.now() >= new Date(2027, 0, 1).getTime())
  const [soundEnabled, setSoundEnabled] = useStoredState('midnight-2027-fireworks-sound', false)
  const [cardOpen, setCardOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const shellRef = useRef<HTMLDivElement>(null)
  const setNewYear = useCallback((value: boolean) => setArrived(value), [])
  const openCard = useCallback(() => setCardOpen(true), [])
  const closeCard = useCallback(() => setCardOpen(false), [])
  const { needsGesture, unlock } = useFireworksAudio(soundEnabled, arrived)

  useEffect(() => {
    if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) return
    const move = (event: PointerEvent) => {
      shellRef.current?.style.setProperty('--cursor-x', `${event.clientX}px`)
      shellRef.current?.style.setProperty('--cursor-y', `${event.clientY}px`)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) return
    const buttons = Array.from(document.querySelectorAll<HTMLElement>('.magnetic'))
    const cleanups = buttons.map(button => {
      const move = (event: PointerEvent) => {
        const rect = button.getBoundingClientRect()
        button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .12}px, ${(event.clientY - rect.top - rect.height / 2) * .12}px)`
      }
      const leave = () => { button.style.transform = '' }
      button.addEventListener('pointermove', move)
      button.addEventListener('pointerleave', leave)
      return () => { button.removeEventListener('pointermove', move); button.removeEventListener('pointerleave', leave) }
    })
    return () => cleanups.forEach(cleanup => cleanup())
  }, [reducedMotion])

  const navigate = (id: string) => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }) }
  const toggleSound = () => {
    if (soundEnabled && needsGesture) { unlock(); return }
    if (soundEnabled) setSoundEnabled(false)
    else { setSoundEnabled(true); unlock() }
  }

  return <div className={`app-shell ${arrived ? 'celebrating' : ''}`} ref={shellRef}>
    <div className="cursor-glow" aria-hidden="true" />
    <FireworksCanvas finale={arrived} reducedMotion={reducedMotion} />
    <header className="site-header"><button className="brand" onClick={() => navigate('home')} aria-label="Back to top"><span className="brand-mark">✳</span><span><strong>THE MIDNIGHT</strong><small>EDITION <i>·</i> 2027</small></span></button>
      <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Main navigation"><button onClick={() => navigate('home')}>The countdown</button><button onClick={() => navigate('wish-wall')}>Wish wall</button><button onClick={() => navigate('time-capsule')}>Time capsule</button></nav>
      <div className="header-actions">{arrived && <button className={`sound-toggle ${needsGesture ? 'needs-gesture' : ''}`} data-firework-skip onClick={toggleSound} aria-label={needsGesture ? 'Start fireworks sound' : soundEnabled ? 'Mute fireworks sound' : 'Enable fireworks sound'} aria-pressed={soundEnabled} title={needsGesture ? 'Tap to play fireworks sound' : soundEnabled ? 'Fireworks sound on' : 'Fireworks sound off'}>{soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}<span className="sound-label">{needsGesture ? 'TAP FOR SOUND' : soundEnabled ? 'SOUND ON' : 'SOUND OFF'}</span></button>}<button className="header-cta magnetic" onClick={openCard}>Make a card <ArrowUpRight size={15} /></button><button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div>
    </header>
    <main>
      <HeroCountdown onCard={openCard} onNewYear={setNewYear} reducedMotion={reducedMotion} />
      <div className="marquee-band"><div><span>HERE’S TO WHAT’S NEXT</span><i>✦</i><span>HERE’S TO WHAT’S NEXT</span><i>✦</i><span>HERE’S TO WHAT’S NEXT</span><i>✦</i><span>HERE’S TO WHAT’S NEXT</span><i>✦</i></div></div>
      <WishWall reducedMotion={reducedMotion} />
      <TimeCapsule reducedMotion={reducedMotion} />
      <section className="closing-section section-shell"><div className="closing-aura" /><div className="section-kicker"><span>03</span> / A FINAL TOAST</div><motion.div initial={{ opacity: 0, y: reducedMotion ? 0 : 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : .7 }}><Sparkles className="closing-spark" size={30} /><h2>Here’s to the<br /><em>beautiful unknown.</em></h2><p>Whatever this new year holds, may you meet it with an open heart and a little bit of wonder.</p><button className="button button-gold magnetic" onClick={openCard}>Send a little joy <ArrowUpRight size={17} /></button></motion.div></section>
    </main>
    <footer className="site-footer"><div className="footer-brand"><span className="brand-mark">✳</span><span>THE MIDNIGHT EDITION <small>© 2027</small></span></div><span className="creator-credit">CRAFTED BY <strong>SHEBIN</strong> <span className="gold-star">✦</span></span><button onClick={() => navigate('home')}>BACK TO TOP ↑</button></footer>
    <GreetingCardModal open={cardOpen} onClose={closeCard} reducedMotion={reducedMotion} />
  </div>
}

export default App
