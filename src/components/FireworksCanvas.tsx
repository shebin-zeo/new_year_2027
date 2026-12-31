import { useEffect, useRef } from 'react'

type Point = { x: number; y: number }
type Spark = Point & { vx: number; vy: number; age: number; maxAge: number; hue: number; size: number; drag: number; gravity: number; trail: Point[] }
type Rocket = Point & { startX: number; startY: number; targetX: number; targetY: number; age: number; duration: number; hue: number; trail: Point[] }
type Flash = Point & { age: number; maxAge: number; hue: number }
type BurstDetail = { x?: number; y?: number }
type Props = { finale: boolean; reducedMotion: boolean }

const palette = [43, 46, 265, 331, 182]
const random = (min: number, max: number) => min + Math.random() * (max - min)

export default function FireworksCanvas({ finale, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const launchRef = useRef<(x: number, y: number) => void>(() => {})
  const finaleRef = useRef(finale)
  finaleRef.current = finale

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

    const burst = (x: number, y: number, hue: number) => {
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
          burst(rocket.targetX, rocket.targetY, rocket.hue)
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

    const launch = (x: number, y: number) => {
      if (document.hidden) return
      const hue = palette[Math.floor(Math.random() * palette.length)]
      if (reducedMotion) burst(x, y, hue)
      else {
        const startY = Math.min(height + 15, y + Math.max(150, height * .24))
        const startX = x + random(-75, 75)
        rockets.push({ x: startX, y: startY, startX, startY,
          targetX: x, targetY: y, age: 0, duration: random(17, 25), hue, trail: [] })
        if (rockets.length > 24) rockets.shift()
      }
      if (!frame) frame = requestAnimationFrame(draw)
    }
    launchRef.current = launch

    const onPointer = (event: PointerEvent) => {
      if (!finaleRef.current || event.button !== 0 || (event.target as HTMLElement)?.closest('input, textarea, [role="dialog"], [data-firework-skip]')) return
      launch(event.clientX, event.clientY)
    }
    const onCustom = (event: Event) => {
      if (!finaleRef.current) return
      const detail = (event as CustomEvent<BurstDetail>).detail
      launch(detail?.x ?? width * random(.25, .75), detail?.y ?? height * random(.18, .55))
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
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!finale) return
    const launch = () => {
      if (document.hidden) return
      launchRef.current(window.innerWidth * random(.12, .88), window.innerHeight * random(.14, .56))
    }
    launch()
    const interval = window.setInterval(launch, reducedMotion ? 2300 : 850)
    return () => window.clearInterval(interval)
  }, [finale, reducedMotion])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
