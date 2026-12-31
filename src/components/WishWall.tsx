import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Heart, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useStoredState } from '../lib/storage'

type Wish = { id: string; text: string; author: string; color: string; date: string; seed?: boolean; likes: number; liked?: boolean }
const colors = [
  { name: 'Champagne', value: 'gold' }, { name: 'Violet', value: 'violet' }, { name: 'Rose', value: 'rose' }, { name: 'Mint', value: 'mint' },
]
const seeds: Wish[] = [
  { id: 'seed-1', text: 'May we find magic in the ordinary moments, and courage in every new beginning.', author: 'The Midnight Edit', color: 'gold', date: 'A wish for 2027', seed: true, likes: 124 },
  { id: 'seed-2', text: 'More slow mornings, brave choices, and stories worth telling.', author: 'A dreamer', color: 'violet', date: 'A wish for 2027', seed: true, likes: 89 },
  { id: 'seed-3', text: 'To becoming the person I once needed, with a little grace along the way.', author: 'Someone hopeful', color: 'rose', date: 'A wish for 2027', seed: true, likes: 67 },
  { id: 'seed-4', text: 'A year of open doors, good people, and the kind of joy that stays.', author: 'A friend', color: 'mint', date: 'A wish for 2027', seed: true, likes: 53 },
]

export default function WishWall({ reducedMotion }: { reducedMotion: boolean }) {
  const [wishes, setWishes] = useStoredState<Wish[]>('midnight-2027-wishes', seeds)
  const [text, setText] = useState('')
  const [author, setAuthor] = useState('')
  const [color, setColor] = useState('gold')
  const [justAdded, setJustAdded] = useState(false)

  const addWish = (event: FormEvent) => {
    event.preventDefault()
    const clean = text.trim()
    if (!clean) return
    setWishes([{ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, text: clean, author: author.trim() || 'Anonymous dreamer', color, date: 'Just now', likes: 0 }, ...wishes])
    setText('')
    setAuthor('')
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 2600)
    window.dispatchEvent(new CustomEvent('newyear:burst', { detail: { x: window.innerWidth * .52, y: window.innerHeight * .45 } }))
  }

  const toggleLike = (id: string) => setWishes(wishes.map(wish => wish.id === id ? { ...wish, liked: !wish.liked, likes: wish.likes + (wish.liked ? -1 : 1) } : wish))

  return <section id="wish-wall" className="section-shell wish-section">
    <div className="section-heading"><div><div className="section-kicker"><span>01</span> / THE WISH WALL</div><h2>Put it into <em>the universe.</em></h2></div><p>A little hope looks good on you. Leave a wish for the year ahead and let it become part of the night.</p></div>
    <div className="wish-layout grid items-start gap-7">
      <form className="wish-form glass-card" onSubmit={addWish}>
        <div className="form-icon"><Sparkles size={23} strokeWidth={1.5} /></div>
        <h3>Your wish begins here.</h3><p>Write a little note to the future.</p>
        <label htmlFor="wish-text">YOUR WISH FOR 2027</label>
        <textarea id="wish-text" maxLength={200} value={text} onChange={event => setText(event.target.value)} placeholder="This year, I hope to…" required />
        <div className="char-count">{text.length} / 200</div>
        <label htmlFor="wish-name">SIGN IT (OPTIONAL)</label>
        <input id="wish-name" maxLength={40} value={author} onChange={event => setAuthor(event.target.value)} placeholder="Your name or a little alias" />
        <label>CHOOSE YOUR GLOW</label>
        <div className="color-picker">{colors.map(item => <button type="button" key={item.value} className={`color-choice color-${item.value} ${color === item.value ? 'selected' : ''}`} onClick={() => setColor(item.value)} title={item.name} aria-label={`${item.name} theme`} aria-pressed={color === item.value} />)}</div>
        <button className="button button-gold wish-submit" data-firework-skip type="submit"><Plus size={17} /> Pin my wish <ArrowUpRight size={17} /></button>
        <AnimatePresence>{justAdded && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="success-note">Your wish is on the wall ✦</motion.div>}</AnimatePresence>
      </form>
      <div className="wishes-area"><div className="wall-label"><span>NOTES TO THE FUTURE</span><span>{wishes.length.toString().padStart(2, '0')} WISHES <span className="gold-star">✦</span></span></div>
        <div className="wish-grid"><AnimatePresence initial={false}>{wishes.map((wish, index) => <motion.article layout={!reducedMotion} initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: reducedMotion ? 1 : .95 }} transition={{ delay: reducedMotion ? 0 : Math.min(index * .05, .25), duration: reducedMotion ? 0 : .3 }} className={`wish-card wish-${wish.color}`} key={wish.id}>
          <div className="wish-quote">“</div><p>{wish.text}</p><div className="wish-card-foot"><div><strong>{wish.author}</strong><span>{wish.date}</span></div><div className="wish-card-actions"><button onClick={() => toggleLike(wish.id)} aria-label={`${wish.liked ? 'Unlike' : 'Like'} wish from ${wish.author}`} className={wish.liked ? 'liked' : ''}><Heart size={15} fill={wish.liked ? 'currentColor' : 'none'} /> {wish.likes}</button>{!wish.seed && <button onClick={() => setWishes(wishes.filter(item => item.id !== wish.id))} aria-label={`Remove wish from ${wish.author}`}><Trash2 size={14} /></button>}</div></div>
        </motion.article>)}</AnimatePresence></div>
      </div>
    </div>
  </section>
}
