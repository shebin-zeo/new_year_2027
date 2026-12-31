import { AnimatePresence, motion } from 'framer-motion'
import { toPng } from 'html-to-image'
import { Download, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { useStoredState } from '../lib/storage'

type CardDetails = { sender: string; recipient: string; message: string; theme: 'gold' | 'violet' | 'rose' }
type ArtworkProps = { details: CardDetails; exportRef?: RefObject<HTMLDivElement | null>; exportMode?: boolean }

function CardArtwork({ details, exportRef, exportMode = false }: ArtworkProps) {
  const recipient = details.recipient.trim() || 'Someone wonderful'
  const sender = details.sender.trim() || 'Your name'
  const compact = details.message.length > 150 || recipient.length > 32 || sender.length > 32
  return <div ref={exportRef} className={`greeting-card card-${details.theme} ${exportMode ? 'export-card' : ''} ${compact ? 'card-compact' : ''}`}>
    <div className="greeting-stars" aria-hidden="true">✦ <span>✧</span> ✦</div>
    <div className="greeting-top">THE MIDNIGHT EDITION <span>01 / 01 / 27</span></div>
    <div className="greeting-body">
      <div className="greeting-recipient">TO <span>{recipient}</span></div>
      <h3>Happy<br /><em>New Year</em><span>2027</span></h3>
      <p>{details.message.trim() || 'Here’s to all the wonderful things ahead.'}</p>
    </div>
    <div className="greeting-bottom">
      <div className="greeting-line" />
      <div className="greeting-signature">WITH LOVE,<span>{sender}</span></div>
      <Sparkles size={17} aria-hidden="true" />
    </div>
  </div>
}

export default function GreetingCardModal({ open, onClose, reducedMotion }: { open: boolean; onClose: () => void; reducedMotion: boolean }) {
  const [details, setDetails] = useStoredState<CardDetails>('midnight-2027-card', {
    sender: '', recipient: '',
    message: 'May this new year bring you beautiful beginnings, bright moments, and everything your heart is hoping for.',
    theme: 'gold',
  })
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const exportRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !modalRef.current) return
      const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!modalRef.current.contains(document.activeElement)) { event.preventDefault(); first.focus() }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); previousFocus?.focus() }
  }, [open, onClose])

  const download = async () => {
    const node = exportRef.current
    if (!node || downloading) return
    setDownloading(true)
    setDownloadError('')
    try {
      await document.fonts.ready
      const options = {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: '#090910',
        width: 440,
        height: 560,
      }
      let png: string
      try {
        png = await toPng(node, options)
      } catch {
        png = await toPng(node, { ...options, skipFonts: true })
      }
      const link = document.createElement('a')
      link.download = 'midnight-2027-greeting.png'
      link.href = png
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch {
      setDownloadError('The card could not be saved. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const update = <K extends keyof CardDetails>(key: K, value: CardDetails[K]) => {
    setDetails({ ...details, [key]: value })
    setDownloadError('')
  }

  return <AnimatePresence>{open && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onPointerDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <motion.div ref={modalRef} className="card-modal glass-card" role="dialog" aria-modal="true" aria-labelledby="card-modal-title" initial={{ opacity: 0, y: reducedMotion ? 0 : 24, scale: reducedMotion ? 1 : .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reducedMotion ? 0 : 16 }} transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 }}>
      <div className="modal-head"><div><div className="section-kicker"><span>MAKE IT PERSONAL</span></div><h2 id="card-modal-title">A note worth <em>keeping.</em></h2></div><button ref={closeRef} className="icon-button" onClick={onClose} aria-label="Close card maker"><X size={20} /></button></div>
      <div className="modal-grid"><div className="modal-form">
        <label htmlFor="recipient">TO</label><input id="recipient" value={details.recipient} maxLength={48} onChange={event => update('recipient', event.target.value)} placeholder="Someone wonderful" />
        <label htmlFor="sender">FROM</label><input id="sender" value={details.sender} maxLength={48} onChange={event => update('sender', event.target.value)} placeholder="Your name" />
        <label htmlFor="card-message">YOUR MESSAGE</label><textarea id="card-message" value={details.message} maxLength={220} onChange={event => update('message', event.target.value)} placeholder="Write something from the heart…" />
        <label>CHOOSE A FINISH</label><div className="card-themes">{(['gold', 'violet', 'rose'] as const).map(theme => <button key={theme} className={`theme-pill theme-${theme} ${details.theme === theme ? 'selected' : ''}`} onClick={() => update('theme', theme)} aria-pressed={details.theme === theme} type="button"><span />{theme}</button>)}</div>
        <button className="button button-gold download-button" onClick={download} disabled={downloading}><Download size={17} />{downloading ? 'Creating your PNG…' : 'Download high-res PNG'}</button>
        <p className="modal-hint">Made just for you · saved directly to your device</p>
        {downloadError && <p className="download-error" role="alert">{downloadError}</p>}
      </div><div className="preview-column"><span className="preview-label">LIVE PREVIEW</span><CardArtwork details={details} /></div></div>
    </motion.div>
    <div className="card-export-stage" aria-hidden="true"><CardArtwork details={details} exportRef={exportRef} exportMode /></div>
  </motion.div>}</AnimatePresence>
}
