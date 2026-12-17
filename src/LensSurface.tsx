import { useEffect, useRef } from 'react'

export function LensSurface({ scene }: { scene: HTMLCanvasElement }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const gl = element?.getContext('webgl', { alpha: false, antialias: false })
    if (!element || !gl) return

    const vertex = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vertex, `
      attribute vec2 point;
      void main() { gl_Position = vec4(point, 0.0, 1.0); }
    `)
    const fragment = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fragment, `
      precision mediump float;
      uniform sampler2D scene;
      uniform vec2 resolution;
      uniform float radius;
      uniform float elapsed;
      uniform float spin;

      vec3 sampleScene(vec2 p) {
        vec2 uv = p / resolution + .5;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(.024);
        return texture2D(scene, vec2(uv.x, 1.0 - uv.y)).rgb;
      }

      void main() {
        vec2 p = gl_FragCoord.xy - resolution * .5;
        float distance = length(p);
        vec2 direction = p / max(1.0, distance);
        float angle = atan(p.y, p.x) - spin;
        float edge = radius * (1.0 + .004 * sin(angle * 3.0 + elapsed * 1.6));
        float t = distance - edge;

        // Compress the surrounding scene toward the horizon and sample its channels independently.
        float band = exp(-max(0.0, t) / max(1.0, radius * .13));
        float pull = radius * .72 * band;
        float twist = band * .13 * sin(angle * 2.0 - elapsed * .58);
        mat2 rotation = mat2(cos(twist), sin(twist), -sin(twist), cos(twist));
        vec2 ray = rotation * direction;
        float split = band * radius * .015;
        vec2 sampleAt = ray * (distance + pull);
        vec3 color = vec3(sampleScene(sampleAt + ray * split).r,
                          sampleScene(sampleAt).g,
                          sampleScene(sampleAt - ray * split).b) * .64;
        // A rounded glass lip sweeps the gallery reflection across its thickness.
        float width = radius * (.15 + .025 * sin(angle * 3.0 + elapsed * .35));
        float u = clamp(.5 + t / max(width, 1.0), 0.0, 1.0);
        float bevel = sqrt(max(0.0, 4.0 * u * (1.0 - u)));
        float turn = spin + (u - .5) * 1.6 + .22 * sin(angle * 2.0);
        vec2 normal = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * direction;
        vec2 uv = normal * (.25 + .22 * bevel);
        vec2 fringe = normal * .003;
        vec3 reflection = vec3(texture2D(scene, .5 + uv + fringe).r,
                               texture2D(scene, .5 + uv).g,
                               texture2D(scene, .5 + uv - fringe).b);
        float crest = u - (.51 + .15 * sin(angle * 2.0 - .4));
        float silver = exp(-50.0 * crest * crest) * (.76 + .17 * cos(angle - 2.0));
        vec3 glass = reflection * (.95 - .55 * silver) + vec3(.97,.96,.95) * silver;
        color = mix(glass, color, smoothstep(.95, 1.0, u));
        color *= smoothstep(0.0, .025, u);
        gl_FragColor = vec4(color, 1.0);
      }
    `)
    gl.compileShader(vertex)
    gl.compileShader(fragment)
    const program = gl.createProgram()!
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    const linked = gl.getProgramParameter(program, gl.LINK_STATUS)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    if (!linked) {
      gl.deleteProgram(program)
      return
    }

    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const point = gl.getAttribLocation(program, 'point')
    gl.enableVertexAttribArray(point)
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0)

    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene)

    const resolution = gl.getUniformLocation(program, 'resolution')
    const radius = gl.getUniformLocation(program, 'radius')
    const elapsed = gl.getUniformLocation(program, 'elapsed')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const lens = element.parentElement?.querySelector('.lens')
    const start = performance.now()
    const spinUniform = gl.getUniformLocation(program, 'spin')
    let hoverSeconds = 0
    let spin = 0
    let speed = 0
    let targetSpeed = 0
    let lastFrame = start
    const stopSpin = () => { targetSpeed = 0 }
    const trackPointer = (event: PointerEvent) => {
      if (!lens || event.pointerType === 'touch') return
      const bounds = lens.getBoundingClientRect()
      const x = (event.clientX - bounds.left) / bounds.width * 2 - 1
      const y = (event.clientY - bounds.top) / bounds.height * 2 - 1
      targetSpeed = Math.hypot(x, y) <= 1 ? (2.5 + x) * .85 : 0
    }
    const stage = element.parentElement
    stage?.addEventListener('pointermove', trackPointer)
    stage?.addEventListener('pointerleave', stopSpin)
    let frame = 0
    let lensRadius = 0
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(1.5, window.devicePixelRatio)
      element.width = Math.max(1, Math.round(element.clientWidth * ratio))
      element.height = Math.max(1, Math.round(element.clientHeight * ratio))
      lensRadius = (lens?.clientWidth ?? element.clientHeight) * ratio / 2
      gl.viewport(0, 0, element.width, element.height)
      gl.uniform2f(resolution, element.width, element.height)
    })
    resize.observe(element)
    if (lens) resize.observe(lens)

    const render = (now: number) => {
      if (lensRadius > 0) {
        const delta = Math.min(.05, (now - lastFrame) / 1000)
        lastFrame = now
        speed = targetSpeed === 0 ? 0 : speed + (targetSpeed - speed) * (1 - Math.exp(-5 * delta))
        if (!motion.matches && speed > 0) {
          spin = (spin + speed * delta) % (2 * Math.PI)
          hoverSeconds += delta
        }
        gl.uniform1f(spinUniform, spin)
        const seconds = (now - start) / 1000
        const progress = motion.matches ? 1 : Math.min(1, seconds / .72)
        const opening = 1 - Math.pow(1 - progress, 3)
        gl.uniform1f(radius, Math.max(1, lensRadius * opening))
        gl.uniform1f(elapsed, hoverSeconds)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        element.dataset.ready = 'true'
      }
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
    const lost = (event: Event) => {
      event.preventDefault()
      delete element.dataset.ready
      cancelAnimationFrame(frame)
    }
    element.addEventListener('webglcontextlost', lost)

    return () => {
      delete element.dataset.ready
      element.removeEventListener('webglcontextlost', lost)
      cancelAnimationFrame(frame)
      resize.disconnect()
      stage?.removeEventListener('pointermove', trackPointer)
      stage?.removeEventListener('pointerleave', stopSpin)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [scene])

  return <canvas ref={canvas} className="lens-surface" aria-hidden="true" />
}
