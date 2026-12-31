import { useEffect, useRef } from 'react'

type Point = { x: number; y: number }
type Spark = Point & { vx: number; vy: number; age: number; maxAge: number; hue: number; size: number; drag: number; gravity: number; trail: Point[] }
type Rocket = Point & { startX: number; startY: number; targetX: number; targetY: number; age: number; duration: number; hue: number; quiet: boolean; forceSound: boolean; trail: Point[] }
type Flash = Point & { age: number; maxAge: number; hue: number }
type BurstDetail = { x?: number; y?: number; forceSound?: boolean }
type Props = { finale: boolean; soundEnabled: boolean; reducedMotion: boolean }

const palette = [43, 46, 265, 331, 182]
const random = (min: number, max: number) => min + Math.random() * (max - min)

export default function FireworksCanvas({ finale, soundEnabled, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const launchRef = useRef<(x: number, y: number, quiet?: boolean, forceSound?: boolean) => void>(() => {})
  const soundRef = useRef(soundEnabled)
  soundRef.current = soundEnabled

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let frame = 0
    let lastTime = 0
    const rockets: Rocket[] = []
    const sparks: Spark[] = []
    const flashes: Flash[] = []
    const audio = { current: null as AudioContext | null, noise: null as AudioBuffer | null }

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

    const prepareAudio = (force: boolean) => {
      if (!soundRef.current && !force) return
      try {
        audio.current ??= new AudioContext()
        if (audio.current.state === 'suspended') void audio.current.resume().catch(() => {})
      } catch { /* Sound is optional. */ }
    }

    const playSound = (force: boolean) => {
      if ((!soundRef.current && !force) || !audio.current || audio.current.state !== 'running') return
      try {
        const ac = audio.current
        const now = ac.currentTime
        if (!audio.noise) {
          const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * .16), ac.sampleRate)
          const data = buffer.getChannelData(0)
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
          audio.noise = buffer
        }
        const noise = ac.createBufferSource()
        const filter = ac.createBiquadFilter()
        const popGain = ac.createGain()
        noise.buffer = audio.noise
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(random(750, 1500), now)
        popGain.gain.setValueAtTime(.0001, now)
        popGain.gain.exponentialRampToValueAtTime(.065, now + .008)
        popGain.gain.exponentialRampToValueAtTime(.0001, now + .15)
        noise.connect(filter).connect(popGain).connect(ac.destination)
        noise.start(now)
        noise.stop(now + .16)

        const shimmer = ac.createOscillator()
        const shimmerGain = ac.createGain()
        shimmer.type = 'sine'
        shimmer.frequency.setValueAtTime(random(700, 1050), now)
        shimmer.frequency.exponentialRampToValueAtTime(220, now + .24)
        shimmerGain.gain.setValueAtTime(.0001, now)
        shimmerGain.gain.exponentialRampToValueAtTime(.028, now + .012)
        shimmerGain.gain.exponentialRampToValueAtTime(.0001, now + .25)
        shimmer.connect(shimmerGain).connect(ac.destination)
        shimmer.start(now)
        shimmer.stop(now + .26)
      } catch { /* Keep the visual celebration running if audio is unavailable. */ }
    }

    const burst = (x: number, y: number, hue: number, quiet: boolean, forceSound: boolean) => {
      flashes.push({ x, y, age: 0, maxAge: reducedMotion ? 10 : 18, hue })
      const count = reducedMotion ? 20 : 62
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + random(-.045, .045)
        const speed = random(reducedMotion ? 1.5 : 2.8, reducedMotion ? 3.4 : 6.6)
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, maxAge: random(42, 72), hue: hue + random(-9, 9),
          size: random(.9, 2.2), drag: random(.975, .989), gravity: random(.025, .055), trail: [] })
      }
      if (!reducedMotion) {
        for (let i = 0; i < 20; i++) {
          const angle = (Math.PI * 2 * i) / 20
          sparks.push({ x, y, vx: Math.cos(angle) * 7, vy: Math.sin(angle) * 7,
            age: 0, maxAge: random(22, 38), hue: hue + random(-4, 4),
            size: random(.7, 1.3), drag: .965, gravity: .018, trail: [] })
        }
      }
      if (sparks.length > 900) sparks.splice(0, sparks.length - 900)
      if (!quiet) playSound(forceSound)
    }

    const draw = (timestamp: number) => {
      const step = Math.min(lastTime ? (timestamp - lastTime) / 16.67 : 1, 2)
      lastTime = timestamp
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i]
        rocket.age += step
        const progress = Math.min(rocket.age / rocket.duration, 1)
        rocket.trail.push({ x: rocket.x, y: rocket.y })
        if (rocket.trail.length > 9) rocket.trail.shift()
        rocket.x = rocket.startX + (rocket.targetX - rocket.startX) * progress
        rocket.y = rocket.startY + (rocket.targetY - rocket.startY) * progress
        ctx.beginPath()
        ctx.moveTo(rocket.trail[0].x, rocket.trail[0].y)
        for (const point of rocket.trail) ctx.lineTo(point.x, point.y)
        ctx.lineTo(rocket.x, rocket.y)
        ctx.lineWidth = 2
        ctx.strokeStyle = `hsla(${rocket.hue}, 95%, 76%, .65)`
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(rocket.x, rocket.y, 3.2, 0, Math.PI * 2)
        ctx.fillStyle = '#fff8df'
        ctx.fill()
        if (progress === 1) {
          burst(rocket.targetX, rocket.targetY, rocket.hue, rocket.quiet, rocket.forceSound)
          rockets.splice(i, 1)
        }
      }

      for (let i = flashes.length - 1; i >= 0; i--) {
        const flash = flashes[i]
        flash.age += step
        const alpha = Math.max(0, 1 - flash.age / flash.maxAge)
        const radius = 8 + flash.age * 5
        const glow = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius)
        glow.addColorStop(0, `hsla(${flash.hue}, 100%, 92%, ${alpha * .55})`)
        glow.addColorStop(1, `hsla(${flash.hue}, 100%, 65%, 0)`)
        ctx.beginPath()
        ctx.arc(flash.x, flash.y, radius, 0, Math.PI * 2)
        ctx.fillStyle = glow
        ctx.fill()
        ctx.beginPath()
        ctx.arc(flash.x, flash.y, radius * .7, 0, Math.PI * 2)
        ctx.lineWidth = 1.2
        ctx.strokeStyle = `hsla(${flash.hue}, 95%, 78%, ${alpha * .32})`
        ctx.stroke()
        if (flash.age >= flash.maxAge) flashes.splice(i, 1)
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]
        spark.age += step
        spark.trail.push({ x: spark.x, y: spark.y })
        if (spark.trail.length > (reducedMotion ? 2 : 6)) spark.trail.shift()
        spark.x += spark.vx * step
        spark.y += spark.vy * step
        spark.vx *= Math.pow(spark.drag, step)
        spark.vy = spark.vy * Math.pow(spark.drag, step) + spark.gravity * step
        const alpha = Math.max(0, 1 - spark.age / spark.maxAge)
        if (spark.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(spark.trail[0].x, spark.trail[0].y)
          for (const point of spark.trail) ctx.lineTo(point.x, point.y)
          ctx.lineTo(spark.x, spark.y)
          ctx.strokeStyle = `hsla(${spark.hue}, 95%, 73%, ${alpha * .46})`
          ctx.lineWidth = spark.size * .8
          ctx.stroke()
        }
        const twinkle = Math.sin(spark.age * .48 + i) > .7 ? 1.35 : 1
        ctx.beginPath()
        ctx.arc(spark.x, spark.y, Math.max(.1, spark.size * alpha * twinkle), 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${spark.hue}, 100%, 80%, ${alpha})`
        ctx.fill()
        if (spark.age >= spark.maxAge) sparks.splice(i, 1)
      }
      ctx.globalCompositeOperation = 'source-over'
      if (rockets.length || sparks.length || flashes.length) frame = requestAnimationFrame(draw)
      else { ctx.clearRect(0, 0, width, height); frame = 0; lastTime = 0 }
    }

    const launch = (x: number, y: number, quiet = false, forceSound = false) => {
      if (document.hidden) return
      const hue = palette[Math.floor(Math.random() * palette.length)]
      prepareAudio(forceSound)
      if (reducedMotion) burst(x, y, hue, quiet, forceSound)
      else {
        const startY = Math.min(height + 15, y + Math.max(150, height * .24))
        const startX = x + random(-75, 75)
        rockets.push({ x: startX, y: startY, startX, startY,
          targetX: x, targetY: y, age: 0, duration: random(17, 25), hue, quiet, forceSound, trail: [] })
        if (rockets.length > 24) rockets.shift()
      }
      if (!frame) frame = requestAnimationFrame(draw)
    }
    launchRef.current = launch

    const onPointer = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target as HTMLElement)?.closest('input, textarea, [role="dialog"], [data-firework-skip]')) return
      launch(event.clientX, event.clientY)
    }
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<BurstDetail>).detail
      launch(detail?.x ?? width * random(.25, .75), detail?.y ?? height * random(.18, .55), false, detail?.forceSound)
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('newyear:burst', onCustom)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('newyear:burst', onCustom)
      if (audio.current) void audio.current.close().catch(() => {})
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!finale) return
    let count = 0
    const launch = () => {
      if (document.hidden) return
      launchRef.current(window.innerWidth * random(.12, .88), window.innerHeight * random(.14, .56), count++ % 3 !== 0)
    }
    launch()
    const interval = window.setInterval(launch, reducedMotion ? 2300 : 850)
    return () => window.clearInterval(interval)
  }, [finale, reducedMotion])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
