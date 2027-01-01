import { useCallback, useEffect, useRef, useState } from 'react'

const crackleUrl = `${import.meta.env.BASE_URL}audio/freesound_community-fireworks-29629.mp3`

export function useFireworksAudio(enabled: boolean, arrived: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const pendingRef = useRef<HTMLAudioElement | null>(null)
  const shouldPlayRef = useRef(enabled && arrived)
  const arrivedRef = useRef(arrived)
  const [needsGesture, setNeedsGesture] = useState(false)

  shouldPlayRef.current = enabled && arrived
  arrivedRef.current = arrived

  const play = useCallback(() => {
    const audio = audioRef.current
    if (!audio || pendingRef.current === audio || !shouldPlayRef.current) return
    if (!audio.paused) {
      setNeedsGesture(false)
      return
    }

    audio.preload = 'auto'
    pendingRef.current = audio
    void audio.play().then(() => {
      if (pendingRef.current === audio) pendingRef.current = null
      if (audioRef.current !== audio || !shouldPlayRef.current) {
        audio.pause()
        return
      }
      setNeedsGesture(false)
    }).catch(() => {
      if (pendingRef.current === audio) pendingRef.current = null
      if (audioRef.current === audio && shouldPlayRef.current) setNeedsGesture(true)
    })
  }, [])

  useEffect(() => {
    const audio = new Audio(crackleUrl)
    audio.loop = true
    audio.volume = .2
    audio.preload = 'none'
    audioRef.current = audio

    return () => {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      if (audioRef.current === audio) audioRef.current = null
      if (pendingRef.current === audio) pendingRef.current = null
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (enabled && arrived) {
      play()
      return
    }
    audio.pause()
    audio.currentTime = 0
    setNeedsGesture(false)
  }, [enabled, arrived, play])

  const unlock = useCallback(() => {
    if (!arrivedRef.current) return
    shouldPlayRef.current = true
    play()
  }, [play])

  useEffect(() => {
    if (!enabled || !arrived || !needsGesture) return
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [enabled, arrived, needsGesture, unlock])

  return { needsGesture, unlock }
}
