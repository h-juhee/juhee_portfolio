import { useEffect, useRef, useState, type RefObject } from 'react'
import { advanceGallery, galleryLayoutPosition, type GalleryMotion } from './galleryMotion'

type Card = { id: string; title: string; period: string; screen?: string }
type Props = {
  cards: Card[]
  motionRef: RefObject<GalleryMotion>
  onReady: (ready: boolean) => void
  onOpen: (id: string, scene: HTMLCanvasElement | null) => void
}

const columns = 40
const rows = 12
const hoverDuration = 500

function createProgram(gl: WebGLRenderingContext) {
  const vertex = gl.createShader(gl.VERTEX_SHADER)!
  gl.shaderSource(vertex, `
    attribute vec2 a_position;
    attribute vec2 a_uv;
    attribute float a_light;
    varying vec2 v_uv;
    varying float v_light;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
      v_uv = a_uv;
      v_light = a_light;
    }
  `)
  const fragment = gl.createShader(gl.FRAGMENT_SHADER)!
  gl.shaderSource(fragment, `
    precision mediump float;
    uniform sampler2D u_card;
    varying vec2 v_uv;
    varying float v_light;
    void main() {
      vec2 corner = max(abs(v_uv - .5) - vec2(.473, .458), 0.0) / vec2(.027, .042);
      float alpha = 1.0 - smoothstep(.91, 1.04, length(corner));
      vec3 color = texture2D(u_card, v_uv).rgb;
      gl_FragColor = vec4(color * v_light, alpha);
    }
  `)
  gl.compileShader(vertex)
  gl.compileShader(fragment)
  const program = gl.createProgram()!
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    return null
  }
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  return program
}

function paintCard(surface: HTMLCanvasElement, card: Card, image?: HTMLImageElement) {
  const context = surface.getContext('2d')!
  const { width, height } = surface
  const base = context.createLinearGradient(0, 0, width, height)
  base.addColorStop(0, '#2e3c52')
  base.addColorStop(1, '#12141a')
  context.fillStyle = base
  context.fillRect(0, 0, width, height)
  if (image) {
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
    const cropWidth = width / scale
    context.drawImage(image, (image.naturalWidth - cropWidth) / 2, 0, cropWidth, height / scale, 0, 0, width, height)
  }
  const fade = context.createLinearGradient(0, height * .48, 0, height)
  fade.addColorStop(0, '#0000')
  fade.addColorStop(1, '#000f')
  context.fillStyle = fade
  context.fillRect(0, 0, width, height)
  context.fillStyle = '#fff'
  context.font = '750 38px Pretendard, sans-serif'
  context.fillText(card.title, 32, height - 61, width - 64)
  context.font = '600 22px "PP Neue Montreal", Pretendard, sans-serif'
  context.fillStyle = '#ddd'
  context.fillText(card.period, 32, height - 28)
}

export function GallerySurface({ cards, motionRef, onReady, onOpen }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const focused = useRef(-1)
  const capture = useRef<((scene: HTMLCanvasElement | null) => void) | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current!
    const motion = motionRef.current
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true })
    if (!gl) return
    const program = createProgram(gl)
    if (!program) return

    const vertexData = new Float32Array((columns + 1) * (rows + 1) * 5)
    const indices = new Uint16Array(columns * rows * 6)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const first = y * (columns + 1) + x
        const second = first + columns + 1
        indices.set([first, second, first + 1, first + 1, second, second + 1], (y * columns + x) * 6)
      }
    }
    const vertexBuffer = gl.createBuffer()
    const indexBuffer = gl.createBuffer()
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertexData.byteLength, gl.DYNAMIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    for (const [name, size, offset] of [['a_position', 2, 0], ['a_uv', 2, 8], ['a_light', 1, 16]] as const) {
      const attribute = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(attribute)
      gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 20, offset)
    }
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)

    let disposed = false
    const textures = cards.map(card => {
      const texture = gl.createTexture()
      const surface = document.createElement('canvas')
      surface.width = 960
      surface.height = 600
      const upload = (image?: HTMLImageElement) => {
        if (disposed) return
        paintCard(surface, card, image)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, surface)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      }
      upload()
      if (card.screen) {
        const image = new Image()
        image.onload = () => upload(image)
        image.src = import.meta.env.BASE_URL + 'screens/' + card.screen
      }
      return texture
    })

    const hover = cards.map(() => ({ value: 0, from: 0, target: 0, started: 0 }))
    const hitAreas: { left: number; top: number; width: number; height: number }[] = []
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = false
    let width = 0
    let height = 0
    let previousFrame = 0
    let scrollEnergy = 0

    const render = (now: number) => {
      if (!visible) return
      if (!width || !height) {
        frame = requestAnimationFrame(render)
        return
      }
      advanceGallery(motion, now, motionPreference.matches, cards.length - 1)
      const current = galleryLayoutPosition(motion.position, cards.length - 1)
      const reduced = motionPreference.matches
      const elapsed = previousFrame ? Math.min(50, now - previousFrame) : 16.7
      previousFrame = now
      const speed = reduced ? 0 : Math.min(1, Math.abs(motion.velocity) / 3.4)
      scrollEnergy = reduced ? 0 : scrollEnergy + (speed - scrollEnergy) * (1 - Math.exp(-elapsed / 150))
      const cardWidth = Math.min(width * (width <= 680 ? .67 : .38), 750, height * .96)
      const cardHeight = Math.min(cardWidth / (width <= 680 ? 1.25 : 1.6), height * .67)
      const focal = Math.max(550, width * .88)
      const stride = cardWidth + 14
      const offsets = cards.map((_, index) => index - current)
      const order = offsets.map((offset, index) => ({ offset, index })).sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset))

      const mouse = pointer.current
      let hoveredIndex = -1
      if (mouse) {
        for (let i = order.length - 1; i >= 0; i--) {
          const { index } = order[i]
          const area = hitAreas[index]
          if (area?.width && mouse.x >= area.left && mouse.x <= area.left + area.width &&
            mouse.y >= area.top && mouse.y <= area.top + area.height) {
            hoveredIndex = index
            break
          }
        }
      }

      gl.clear(gl.COLOR_BUFFER_BIT)
      for (const { offset, index } of order) {
        const button = buttons.current[index]
        if (!button) continue
        if (Math.abs(offset) > 1.85) {
          button.hidden = true
          hitAreas[index] = { left: 0, top: 0, width: 0, height: 0 }
          continue
        }
        const previous = hitAreas[index]
        const response = hover[index]
        const target = hoveredIndex === index || focused.current === index ? 1 : 0
        if (target !== response.target) {
          response.from = response.value
          response.target = target
          response.started = now
        }
        const progress = reduced ? 1 : Math.min(1, (now - response.started) / hoverDuration)
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
        response.value = response.from + (response.target - response.from) * eased
        const dent = response.value * cardHeight * .29
        const center = offset * stride
        const surface = (x: number, y: number) => {
          const u = (x - center) / (cardWidth * .5)
          const v = y / (cardHeight * .5)
          const arc = -x * x / (width * 2.55)
          const ribbon = Math.sin(x / cardWidth * 2.45 + .9) * cardHeight * .29
          const arch = Math.max(0, 1 - u * u)
          const scrollBend = arch * scrollEnergy * cardHeight * .045
          return arc + ribbon + scrollBend - dent * arch * Math.max(0, 1 - v * v)
        }

        let minX = Infinity
        let maxX = -Infinity
        let minY = Infinity
        let maxY = -Infinity
        let cursor = 0
        for (let row = 0; row <= rows; row++) {
          const v = row / rows
          const y = (v - .5) * cardHeight
          for (let col = 0; col <= columns; col++) {
            const u = col / columns
            const x = center + (u - .5) * cardWidth
            const depth = surface(x, y)
            const scale = focal / (focal - depth)
            const dx = surface(x + 1, y) - depth
            const bank = Math.max(-.09, Math.min(.09, dx * .16))
            const px = (x - y * bank) * scale
            const py = y * scale
            const dy = (surface(x, y + 1) - depth)
            const normal = (-dx * -.32 - dy * .4 + .86) / Math.hypot(dx, dy, 1)
            const shade = Math.min(1.27, .58 + normal * .43 + response.value * .1)
            vertexData[cursor++] = px / (width / 2)
            vertexData[cursor++] = -py / (height / 2)
            vertexData[cursor++] = u
            vertexData[cursor++] = v
            vertexData[cursor++] = shade
            minX = Math.min(minX, px)
            maxX = Math.max(maxX, px)
            minY = Math.min(minY, py)
            maxY = Math.max(maxY, py)
          }
        }

        const area = { left: width / 2 + minX, top: height / 2 + minY, width: maxX - minX, height: maxY - minY }
        hitAreas[index] = area
        button.hidden = false
        button.tabIndex = area.left + area.width > 0 && area.left < width ? 0 : -1
        if (!previous || Math.abs(previous.left - area.left) > .05 || Math.abs(previous.top - area.top) > .05) {
          button.style.transform = `translate(${area.left}px, ${area.top}px)`
        }
        if (!previous || Math.abs(previous.width - area.width) > .05) button.style.width = `${area.width}px`
        if (!previous || Math.abs(previous.height - area.height) > .05) button.style.height = `${area.height}px`
        button.style.zIndex = String(10 - Math.round(Math.abs(offset) * 3))

        gl.bindTexture(gl.TEXTURE_2D, textures[index])
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertexData)
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
      }
      if (capture.current) {
        const snapshot = document.createElement('canvas')
        snapshot.width = canvas.width
        snapshot.height = canvas.height
        const context = snapshot.getContext('2d')
        context?.drawImage(canvas, 0, 0)
        const open = capture.current
        capture.current = null
        open(context ? snapshot : null)
      }
      frame = requestAnimationFrame(render)
    }

    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const ratio = Math.min(2, window.devicePixelRatio)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
    })
    resize.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      previousFrame = 0
      cancelAnimationFrame(frame)
      if (visible) frame = requestAnimationFrame(render)
    })
    observer.observe(canvas)
    const lost = (event: Event) => {
      event.preventDefault()
      setReady(false)
      onReady(false)
      visible = false
      cancelAnimationFrame(frame)
    }
    canvas.addEventListener('webglcontextlost', lost)
    setReady(true)
    onReady(true)

    return () => {
      disposed = true
      canvas.removeEventListener('webglcontextlost', lost)
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      textures.forEach(texture => gl.deleteTexture(texture))
      gl.deleteBuffer(vertexBuffer)
      gl.deleteBuffer(indexBuffer)
      gl.deleteProgram(program)
    }
  }, [cards, motionRef, onReady])

  return (
    <div
      className="gallery-surface"
      data-ready={ready}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse' || event.buttons) {
          pointer.current = null
          return
        }
        const box = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top }
      }}
      onPointerLeave={() => { pointer.current = null }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      {ready && cards.map((card, index) => (
        <button
          key={card.id}
          ref={element => { buttons.current[index] = element }}
          type="button"
          className="gallery-surface-card"
          aria-label={card.title}
          aria-haspopup="dialog"
          onFocus={event => { if (event.currentTarget.matches(':focus-visible')) focused.current = index }}
          onBlur={() => { focused.current = -1 }}
          onClick={() => { capture.current = scene => onOpen(card.id, scene) }}
        />
      ))}
    </div>
  )
}
