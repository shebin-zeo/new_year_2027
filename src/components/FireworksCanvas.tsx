import { useEffect, useRef } from 'react'

type Spark = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; hue: number; size: number; trail: { x: number; y: number }[] }
type FireworksProps = { finale: boolean; soundEnabled: boolean; reducedMotion: boolean }

export default function FireworksCanvas({ finale, soundEnabled, reducedMotion }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const burstRef = useRef<(x: number, y: number, quiet?: boolean) => void>(() => {})
  const soundRef = useRef(soundEnabled)
  soundRef.current = soundEnabled

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) return
    const ctx = context
    let width = 0
    let height = 0
    let animation = 0
    const audio = { current: null as AudioContext | null }
    const sparks: Spark[] = []
    const palette = [42, 45, 267, 330, 185]

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const chime = () => {
      if (!soundRef.current) return
      try {
        audio.current ??= new AudioContext()
        const audioContext = audio.current
        if (audioContext.state === 'suspended') void audioContext.resume()
        const oscillator = audioContext.createOscillator()
        const gain = audioContext.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(480 + Math.random() * 240, audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(140, audioContext.currentTime + 0.22)
        gain.gain.setValueAtTime(0.0001, audioContext.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.045, audioContext.currentTime + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.25)
        oscillator.connect(gain).connect(audioContext.destination)
        oscillator.start()
        oscillator.stop(audioContext.currentTime + 0.26)
      } catch { /* Audio is an optional enhancement. */ }
    }

    const burst = (x: number, y: number, quiet = false) => {
      const hue = palette[Math.floor(Math.random() * palette.length)]
      const count = reducedMotion ? 22 : 62
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15
        const speed = (reducedMotion ? 1.2 : 2.1) + Math.random() * (reducedMotion ? 2 : 4)
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0, maxLife: 35 + Math.random() * 35, hue: hue + Math.random() * 18 - 9, size: 1 + Math.random() * 1.8, trail: [] })
      }
      if (!animation) animation = requestAnimationFrame(draw)
      if (!quiet) chime()
    }
    burstRef.current = burst

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]
        spark.life++
        spark.trail.push({ x: spark.x, y: spark.y })
        if (spark.trail.length > (reducedMotion ? 2 : 5)) spark.trail.shift()
        spark.x += spark.vx
        spark.y += spark.vy
        spark.vx *= 0.985
        spark.vy = spark.vy * 0.985 + 0.035
        const alpha = Math.max(0, 1 - spark.life / spark.maxLife)
        if (spark.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(spark.trail[0].x, spark.trail[0].y)
          for (const point of spark.trail) ctx.lineTo(point.x, point.y)
          ctx.strokeStyle = `hsla(${spark.hue}, 90%, 72%, ${alpha * 0.42})`
          ctx.lineWidth = spark.size * 0.8
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(spark.x, spark.y, spark.size * alpha, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${spark.hue}, 95%, 76%, ${alpha})`
        ctx.fill()
        if (spark.life >= spark.maxLife) sparks.splice(i, 1)
      }
      ctx.globalCompositeOperation = 'source-over'
      if (sparks.length) animation = requestAnimationFrame(draw)
      else { ctx.clearRect(0, 0, width, height); animation = 0 }
    }

    const onPointer = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target as HTMLElement)?.closest('input, textarea')) return
      burst(event.clientX, event.clientY)
    }
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<{ x?: number; y?: number }>).detail
      burst(detail?.x ?? width * (0.25 + Math.random() * 0.5), detail?.y ?? height * (0.2 + Math.random() * 0.4))
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('newyear:burst', onCustom)
    return () => {
      cancelAnimationFrame(animation)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('newyear:burst', onCustom)
      if (audio.current) void audio.current.close()
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!finale) return
    const launch = () => burstRef.current(window.innerWidth * (0.12 + Math.random() * 0.76), window.innerHeight * (0.13 + Math.random() * 0.53), true)
    launch()
    const interval = window.setInterval(launch, reducedMotion ? 2400 : 750)
    return () => window.clearInterval(interval)
  }, [finale, reducedMotion])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
