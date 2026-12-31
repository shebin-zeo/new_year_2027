import { AnimatePresence, motion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { Download, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useStoredState } from '../lib/storage'

type CardDetails = { sender: string; recipient: string; message: string; theme: 'gold' | 'violet' | 'rose' }

export default function GreetingCardModal({ open, onClose, reducedMotion }: { open: boolean; onClose: () => void; reducedMotion: boolean }) {
  const [details, setDetails] = useStoredState<CardDetails>('midnight-2027-card', { sender: '', recipient: '', message: 'May this new year bring you beautiful beginnings, bright moments, and everything your heart is hoping for.', theme: 'gold' })
  const [downloading, setDownloading] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey) }
  }, [open, onClose])

  const download = async () => {
    if (!cardRef.current) return
    setDownloading(true)
    try {
      const url = await toPng(cardRef.current, { pixelRatio: 3, cacheBust: true, backgroundColor: '#090911' })
      const link = document.createElement('a')
      link.download = 'midnight-2027-greeting.png'
      link.href = url
      link.click()
    } catch {
      alert('The card could not be saved. Please try again in a moment.')
    } finally { setDownloading(false) }
  }

  const update = <K extends keyof CardDetails>(key: K, value: CardDetails[K]) => setDetails({ ...details, [key]: value })

  return <AnimatePresence>{open && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <motion.div className="card-modal glass-card" role="dialog" aria-modal="true" aria-labelledby="card-modal-title" initial={{ opacity: 0, y: reducedMotion ? 0 : 24, scale: reducedMotion ? 1 : .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reducedMotion ? 0 : 16 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
      <div className="modal-head"><div><div className="section-kicker"><span>MAKE IT PERSONAL</span></div><h2 id="card-modal-title">A note worth <em>keeping.</em></h2></div><button ref={closeRef} className="icon-button" onClick={onClose} aria-label="Close card maker"><X size={20} /></button></div>
      <div className="modal-grid"><div className="modal-form">
        <label htmlFor="recipient">TO</label><input id="recipient" value={details.recipient} maxLength={36} onChange={event => update('recipient', event.target.value)} placeholder="Someone wonderful" />
        <label htmlFor="sender">FROM</label><input id="sender" value={details.sender} maxLength={36} onChange={event => update('sender', event.target.value)} placeholder="Your name" />
        <label htmlFor="card-message">YOUR MESSAGE</label><textarea id="card-message" value={details.message} maxLength={220} onChange={event => update('message', event.target.value)} placeholder="Write something from the heart…" />
        <label>CHOOSE A FINISH</label><div className="card-themes">{(['gold', 'violet', 'rose'] as const).map(theme => <button key={theme} className={`theme-pill theme-${theme} ${details.theme === theme ? 'selected' : ''}`} onClick={() => update('theme', theme)} aria-pressed={details.theme === theme} type="button"><span />{theme}</button>)}</div>
        <button className="button button-gold download-button" onClick={download} disabled={downloading}><Download size={17} />{downloading ? 'Creating your PNG…' : 'Download high-res PNG'}</button><p className="modal-hint">Made just for you · saved directly to your device</p>
      </div><div className="preview-column"><span className="preview-label">LIVE PREVIEW</span><div className={`greeting-card card-${details.theme}`} ref={cardRef}>
        <div className="greeting-stars">✦ <span>✧</span> ✦</div><div className="greeting-top">THE MIDNIGHT EDITION <span>01 / 01 / 27</span></div>
        <div className="greeting-body"><span className="greeting-overline">TO {details.recipient.trim() || 'SOMEONE WONDERFUL'}</span><h3>Happy<br /><em>New Year</em><span>2027</span></h3><p>{details.message.trim() || 'Here’s to all the wonderful things ahead.'}</p></div>
        <div className="greeting-bottom"><div className="greeting-line" /><span>WITH LOVE, {details.sender.trim() || 'YOUR NAME'}</span><Sparkles size={17} /></div>
      </div></div></div>
    </motion.div>
  </motion.div>}</AnimatePresence>
}
