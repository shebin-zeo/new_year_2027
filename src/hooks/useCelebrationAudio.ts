import { useCallback, useEffect, useRef, useState } from 'react'

type Tracks = {
  countdown: HTMLAudioElement
  newYear: HTMLAudioElement
  fireworks: HTMLAudioElement
}

const audioUrl = (file: string) => `${import.meta.env.BASE_URL}audio/${file}`

export function useCelebrationAudio(enabled: boolean, arrived: boolean) {
  const tracksRef = useRef<Tracks | null>(null)
  const fadesRef = useRef(new Map<HTMLAudioElement, number>())
  const pendingRef = useRef(new Set<HTMLAudioElement>())
  const enabledRef = useRef(enabled)
  const arrivedRef = useRef(arrived)
  const mountedRef = useRef(false)
  enabledRef.current = enabled
  arrivedRef.current = arrived
  const [needsGesture, setNeedsGesture] = useState(false)

  const stopFades = useCallback(() => {
    for (const frame of fadesRef.current.values()) cancelAnimationFrame(frame)
    fadesRef.current.clear()
  }, [])

  const fadeTo = useCallback((track: HTMLAudioElement, target: number, duration: number, done?: () => void) => {
    const existing = fadesRef.current.get(track)
    if (existing) cancelAnimationFrame(existing)
    if (document.hidden) {
      track.volume = target
      fadesRef.current.delete(track)
      done?.()
      return
    }
    const from = track.volume
    const started = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - started) / duration, 1)
      track.volume = from + (target - from) * progress
      if (progress < 1) fadesRef.current.set(track, requestAnimationFrame(tick))
      else { fadesRef.current.delete(track); done?.() }
    }
    fadesRef.current.set(track, requestAnimationFrame(tick))
  }, [])

  const playTrack = useCallback((track: HTMLAudioElement, volume: number, mainTrack: boolean) => {
    if (pendingRef.current.has(track)) return
    if (!track.paused) {
      fadeTo(track, volume, 500)
      if (mainTrack) setNeedsGesture(false)
      return
    }
    track.volume = 0
    pendingRef.current.add(track)
    void track.play().then(() => {
      pendingRef.current.delete(track)
      const expected = arrivedRef.current ? tracksRef.current?.newYear : tracksRef.current?.countdown
      const current = tracksRef.current && Object.values(tracksRef.current).includes(track)
      if (!mountedRef.current || !enabledRef.current || !current || (mainTrack && track !== expected)) { track.pause(); return }
      if (mainTrack) setNeedsGesture(false)
      fadeTo(track, volume, 850)
    }).catch(() => {
      pendingRef.current.delete(track)
      const expected = arrivedRef.current ? tracksRef.current?.newYear : tracksRef.current?.countdown
      const current = tracksRef.current && Object.values(tracksRef.current).includes(track)
      if (mountedRef.current && mainTrack && enabledRef.current && current && track === expected) setNeedsGesture(true)
    })
  }, [fadeTo])

  useEffect(() => {
    mountedRef.current = true
    const makeTrack = (file: string) => {
      const track = new Audio(audioUrl(file))
      track.preload = 'none'
      return track
    }
    tracksRef.current = {
      countdown: makeTrack('viacheslavstarostin-new-year-countdown-645436.mp3'),
      newYear: makeTrack('mfcc-new-year-new-year-music-652223.mp3'),
      fireworks: makeTrack('freesound_community-fireworks-29629.mp3'),
    }
    tracksRef.current.countdown.loop = true
    tracksRef.current.newYear.loop = true
    return () => {
      mountedRef.current = false
      stopFades()
      if (tracksRef.current) Object.values(tracksRef.current).forEach(track => track.pause())
      pendingRef.current.clear()
      tracksRef.current = null
    }
  }, [stopFades])

  useEffect(() => {
    const tracks = tracksRef.current
    if (!tracks) return
    stopFades()
    if (!enabled) {
      Object.values(tracks).forEach(track => track.pause())
      setNeedsGesture(false)
      return
    }

    Object.values(tracks).forEach(track => { track.preload = 'auto' })
    if (arrived) {
      fadeTo(tracks.countdown, 0, 600, () => tracks.countdown.pause())
      tracks.fireworks.loop = true
      playTrack(tracks.newYear, .62, true)
      playTrack(tracks.fireworks, .16, false)
    } else {
      tracks.newYear.pause()
      tracks.fireworks.loop = false
      tracks.fireworks.pause()
      playTrack(tracks.countdown, .48, true)
    }
  }, [enabled, arrived, fadeTo, playTrack, stopFades])

  const unlock = useCallback(() => {
    const tracks = tracksRef.current
    if (!tracks) return
    enabledRef.current = true
    playTrack(arrived ? tracks.newYear : tracks.countdown, arrived ? .62 : .48, true)
    if (arrived) {
      tracks.fireworks.loop = true
      playTrack(tracks.fireworks, .16, false)
    }
  }, [arrived, playTrack])

  useEffect(() => {
    if (!enabled || !needsGesture) return
    const resume = () => unlock()
    window.addEventListener('pointerdown', resume)
    window.addEventListener('keydown', resume)
    return () => {
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
    }
  }, [enabled, needsGesture, unlock])

  useEffect(() => {
    const finishHiddenFades = () => {
      if (!document.hidden || !enabledRef.current || !tracksRef.current) return
      stopFades()
      const tracks = tracksRef.current
      if (arrivedRef.current) {
        tracks.countdown.volume = 0
        tracks.countdown.pause()
        tracks.newYear.volume = .62
        tracks.fireworks.volume = .16
      } else {
        tracks.countdown.volume = .48
      }
    }
    document.addEventListener('visibilitychange', finishHiddenFades)
    return () => document.removeEventListener('visibilitychange', finishHiddenFades)
  }, [stopFades])

  return { needsGesture, unlock }
}
