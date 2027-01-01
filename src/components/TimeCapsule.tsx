import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Pencil, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useStoredState } from '../lib/storage'

type Capsule = { highlights: string[]; goals: string[] }
const defaultCapsule: Capsule = { highlights: ['', '', ''], goals: ['', '', ''] }
const defaultProgress = [false, false, false]

export default function TimeCapsule({ reducedMotion }: { reducedMotion: boolean }) {
  const [capsule, setCapsule] = useStoredState<Capsule>('midnight-2027-capsule', defaultCapsule)
  const [completedGoals, setCompletedGoals] = useStoredState<boolean[]>('midnight-2027-goal-progress', defaultProgress)
  const [view, setView] = useState<'past' | 'future'>('past')
  const [editing, setEditing] = useState(false)
  const isPast = view === 'past'
  const prompts = isPast
    ? ['A moment I’ll never forget', 'Something I’m proud of', 'A lesson I’m taking with me']
    : ['A dream I’ll make time for', 'A way I’ll grow', 'A feeling I want more of']
  const values = isPast ? capsule.highlights : capsule.goals
  const completedCount = capsule.goals.filter((goal, index) => goal.trim() && completedGoals[index]).length

  const update = (index: number, value: string) => {
    const key = isPast ? 'highlights' : 'goals'
    setCapsule(current => ({
      ...current,
      [key]: current[key].map((note, noteIndex) => noteIndex === index ? value : note),
    }))
    if (!isPast) setCompletedGoals(current => current.map((done, goalIndex) => goalIndex === index ? false : done))
  }

  const toggleGoal = (index: number) => {
    if (!capsule.goals[index]?.trim()) return
    setCompletedGoals(current => current.map((done, goalIndex) => goalIndex === index ? !done : done))
  }

  return <section id="time-capsule" className="section-shell capsule-section">
    <div className="section-heading"><div><div className="section-kicker"><span>02</span> / THE TIME CAPSULE</div><h2>Every ending is <em>a beginning.</em></h2></div><p>Hold onto the moments that made you, and make room for the ones still to come.</p></div>
    <div className="capsule-shell glass-card">
      <div className="capsule-top">
        <div className="capsule-tabs" role="tablist" aria-label="Time capsule year"><button role="tab" aria-selected={isPast} className={isPast ? 'active' : ''} onClick={() => { setView('past'); setEditing(false) }}>2026 <span>LOOK BACK</span></button><span className="tab-arrow">→</span><button role="tab" aria-selected={!isPast} className={!isPast ? 'active' : ''} onClick={() => { setView('future'); setEditing(false) }}>2027 <span>LOOK AHEAD</span></button></div>
        <button className="capsule-edit" onClick={() => setEditing(!editing)}>{editing ? <Check size={15} /> : <Pencil size={15} />}{editing ? 'Done editing' : 'Edit your notes'}</button>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, x: reducedMotion ? 0 : isPast ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reducedMotion ? 0 : isPast ? 20 : -20 }} transition={{ duration: reducedMotion ? .01 : .3 }} className="capsule-content">
          <div className="capsule-intro"><span className="capsule-year">20<em>{isPast ? '26' : '27'}</em></span><div><span className="capsule-overline">{isPast ? 'THE CHAPTER WE LIVED' : 'THE CHAPTER WE WRITE'}</span><h3>{isPast ? 'What a year it’s been.' : 'The page is yours.'}</h3><p>{isPast ? 'The beautiful, messy, unforgettable parts of your story.' : 'Three intentions to carry into the year ahead.'}</p></div></div>
          {!isPast && <div className="capsule-progress"><div className="capsule-progress-heading"><span>YOUR 2027 MOMENTUM</span><strong>{completedCount} of 3 goals complete</strong></div><div className="capsule-progress-track" role="progressbar" aria-label="2027 goals completed" aria-valuemin={0} aria-valuemax={3} aria-valuenow={completedCount}><span style={{ width: `${completedCount / 3 * 100}%` }} /></div></div>}
          <div className="capsule-cards grid grid-cols-1 sm:grid-cols-3">{prompts.map((prompt, index) => {
            const completed = !isPast && Boolean(values[index]?.trim()) && Boolean(completedGoals[index])
            return <div className={`capsule-card ${completed ? 'capsule-card-complete' : ''}`} key={prompt}>
              <span className="capsule-card-number">0{index + 1} <Sparkles size={13} /></span>
              <h4>{prompt}</h4>
              {editing ? <textarea aria-label={prompt} maxLength={140} value={values[index] || ''} onChange={event => update(index, event.target.value)} placeholder="Write your note here…" /> : <p>{values[index] || <span className="empty-note">Your story goes here. Select “Edit your notes” to begin.</span>}</p>}
              {!isPast && !editing && values[index]?.trim() && <button className="capsule-goal-toggle" data-firework-skip type="button" aria-label={`Mark goal ${index + 1} ${completed ? 'incomplete' : 'complete'}`} aria-pressed={completed} onClick={() => toggleGoal(index)}><Check size={14} aria-hidden="true" />{completed ? 'Completed' : 'Mark complete'}</button>}
            </div>
          })}</div>
        </motion.div>
      </AnimatePresence>
      <div className="capsule-footer"><span><span className="tiny-lock">✦</span> YOUR NOTES ARE SAVED ON THIS DEVICE</span><button onClick={() => { setView(isPast ? 'future' : 'past'); setEditing(false) }}>{isPast ? 'Look ahead to 2027' : 'Reflect on 2026'} {isPast ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}</button></div>
    </div>
  </section>
}
