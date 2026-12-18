import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { career, featured, galleryProjects, profile, type Project } from './projects'
import { GallerySurface } from './GallerySurface'
import { LensSurface } from './LensSurface'
import { advanceGallery, galleryLayoutPosition, type GalleryMotion } from './galleryMotion'
import './App.css'

const screenUrl = (file: string) => import.meta.env.BASE_URL + 'screens/' + file

function ProjectLinks({ project }: { project: Project }) {
  const siteLabel = project.demo && new URL(project.demo).hostname.endsWith('.vercel.app') ? 'Vercel' : '사이트 열기'
  return (
    <div className="project-links">
      {project.github && <a href={project.github} lang="en" target="_blank" rel="noopener noreferrer" aria-label={project.title + ' GitHub (새 탭)'}>GitHub <span aria-hidden="true">↗</span></a>}
      {project.demo && <a href={project.demo} lang={siteLabel === 'Vercel' ? 'en' : 'ko'} target="_blank" rel="noopener noreferrer" aria-label={project.title + ' ' + siteLabel + ' (새 탭)'}>{siteLabel} <span aria-hidden="true">↗</span></a>}
    </div>
  )
}

function DemoImage({ file, alt, eager = false }: { file: string; alt: string; eager?: boolean }) {
  return <img src={screenUrl(file)} alt={alt} width={1440} height={900} loading={eager ? 'eager' : 'lazy'} />
}

function ProjectDialog({ project, scene, close }: { project: Project; scene: HTMLCanvasElement | null; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lens = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()

  }, [])

  return (
    <dialog
      className="project-dialog"
      ref={dialog}
      aria-labelledby="project-lens-title"
      onClose={close}
      onClick={event => {
        if (!(event.target instanceof Element) || event.target.closest('button, a')) return
        const bounds = lens.current?.getBoundingClientRect()
        if (!bounds?.width || !bounds.height) return
        const x = (event.clientX - bounds.left) / bounds.width * 2 - 1
        const y = (event.clientY - bounds.top) / bounds.height * 2 - 1
        if (x * x + y * y > 1) dialog.current?.close()
      }}
    >
      <div className="dialog-bar">
        <span lang="en">HONG JUHEE</span>
      </div>
      <div className="lens-stage">
        {scene && <LensSurface scene={scene} />}
        <svg className="lens-filter" width="0" height="0" aria-hidden="true">
          <filter id="lens-refraction" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage href={import.meta.env.BASE_URL + 'lens-displacement.png'} preserveAspectRatio="none" result="displacement" />
            <feDisplacementMap in="SourceGraphic" in2="displacement" scale="88" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <div className="lens-neighbors" aria-hidden="true">
          {featured.filter(item => item.id !== project.id && item.screen).slice(0, 2).map(item => (
            <figure key={item.id}>
              {item.screen && <DemoImage file={item.screen} alt="" eager />}
              <figcaption>{item.title}</figcaption>
            </figure>
          ))}
        </div>
        <div className="lens" ref={lens}>
          <div className="lens-rim" aria-hidden="true">
            {project.screen && <>
              <img className="lens-image" src={screenUrl(project.screen)} alt="" />
              <img className="lens-reflection" src={screenUrl(project.screen)} alt="" />
            </>}
          </div>
          <div className="lens-copy">
            <p className="metadata">{project.period}</p>
            <h2 id="project-lens-title" lang="ko">{project.title}</h2>
            <p lang="ko">{project.summary}</p>
            {project.stack?.length ? (
              <ul className="lens-stack" aria-label="사용 기술">
                {project.stack.map(technology => <li key={technology}>{technology}</li>)}
              </ul>
            ) : (
              <p className="metadata lens-stack-status" lang="ko">사용 기술 미공개</p>
            )}
            <ProjectLinks project={project} />
            <button type="button" className="lens-close" onClick={() => dialog.current?.close()} aria-label="닫기" autoFocus>
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
const mobileGalleryQuery = '(max-width: 680px)'
const lastGalleryCard = galleryProjects.length - 1
const contactEmail = '103juhee@naver.com'

function App() {
  const [projectDetail, setProjectDetail] = useState<{ project: Project; scene: HTMLCanvasElement | null } | null>(null)
  const [galleryPosition, setGalleryPosition] = useState(0)
  const [mobileGallery, setMobileGallery] = useState(() => window.matchMedia(mobileGalleryQuery).matches)
  const track = useRef<HTMLElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const motion = useRef<GalleryMotion>({ position: 0, target: 0, velocity: 0, timestamp: 0 })
  const webglReady = useRef(false)
  const fallbackFrame = useRef(0)
  const gesture = useRef<{ start: number; last: number; time: number; velocity: number } | null>(null)
  const suppressClick = useRef(false)

  const onRendererReady = useCallback((ready: boolean) => {
    webglReady.current = ready
    if (ready) {
      cancelAnimationFrame(fallbackFrame.current)
      fallbackFrame.current = 0
    } else {
      setGalleryPosition(motion.current.position)
    }
  }, [])

  function moveGallery(delta: number, immediate = false) {
    const state = motion.current
    const now = performance.now()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (now - state.timestamp > 250) state.timestamp = now
    state.target = Math.max(0, Math.min(lastGalleryCard, (immediate ? state.position : state.target) + delta))
    if (immediate) {
      state.position = state.target
      state.velocity = 0
      state.timestamp = now
    }
    if (webglReady.current) return

    if (immediate || reduced) {
      cancelAnimationFrame(fallbackFrame.current)
      fallbackFrame.current = 0
      advanceGallery(state, now, reduced, lastGalleryCard)
      setGalleryPosition(state.position)
      return
    }
    if (fallbackFrame.current) return

    function renderFallback(time: number) {
      advanceGallery(state, time, false, lastGalleryCard)
      setGalleryPosition(state.position)
      fallbackFrame.current = state.position === state.target ? 0 : requestAnimationFrame(renderFallback)
    }
    fallbackFrame.current = requestAnimationFrame(renderFallback)
  }

  useEffect(() => {
    const element = track.current
    if (!element) return
    const contact = element.querySelector<HTMLElement>('#end')
    const contactLink = document.querySelector<HTMLAnchorElement>('.topbar a[href="#end"]')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let contactFrame = 0
    let contactProgress = window.location.hash === '#end' ? 1 : 0
    let contactTime = 0
    let contactTarget = 0
    contact?.style.setProperty('--contact-progress', String(contactProgress))
    const playContactIntro = () => {
      if (contact && !contact.dataset.cardIntro && contactProgress === 1 && contactTarget === 1) {
        contact.dataset.cardIntro = reducedMotion.matches ? 'done' : 'playing'
      }
    }

    const animateContact = (time: number) => {
      const duration = media.matches ? 2600 : 5100
      const step = Math.min(time - contactTime, 50) / duration
      contactTime = time
      contactProgress += Math.sign(contactTarget - contactProgress) * Math.min(step, Math.abs(contactTarget - contactProgress))
      contact?.style.setProperty('--contact-progress', String(contactProgress))
      playContactIntro()
      contactFrame = contactProgress === contactTarget ? 0 : requestAnimationFrame(animateContact)
    }

    const updateContact = () => {
      if (!contact || !element.clientWidth) return
      const distance = contact.getBoundingClientRect().left - element.getBoundingClientRect().left
      contactTarget = distance < element.clientWidth * .12 ? 1 : 0
      if (reducedMotion.matches) {
        cancelAnimationFrame(contactFrame)
        contactFrame = 0
        contactProgress = contactTarget
        contact.style.setProperty('--contact-progress', String(contactProgress))
        playContactIntro()
      } else if (!contactFrame && contactProgress !== contactTarget) {
        contactTime = performance.now()
        contactFrame = requestAnimationFrame(animateContact)
      }
    }
    const openContactCard = (event: MouseEvent) => {
      if (!contact || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      cancelAnimationFrame(contactFrame)
      contactFrame = 0
      contactProgress = contactTarget = 1
      contact.style.setProperty('--contact-progress', '1')
      contact.scrollIntoView({ behavior: 'instant', inline: 'start', block: 'nearest' })
      if (window.location.hash !== '#end') history.pushState(null, '', '#end')
      contact.focus({ preventScroll: true })
      playContactIntro()
    }
    contactLink?.addEventListener('click', openContactCard)
    if (contactProgress === 1) {
      contact?.scrollIntoView({ behavior: 'instant', inline: 'start', block: 'nearest' })
      contactTarget = 1
      playContactIntro()
    }
    updateContact()
    element.addEventListener('scroll', updateContact, { passive: true })
    window.addEventListener('resize', updateContact)
    reducedMotion.addEventListener('change', updateContact)
    const media = window.matchMedia(mobileGalleryQuery)
    const onGalleryLayoutChange = () => {
      gesture.current = null
      suppressClick.current = false
      webglReady.current = false
      cancelAnimationFrame(fallbackFrame.current)
      fallbackFrame.current = 0
      setGalleryPosition(motion.current.position)
      setMobileGallery(media.matches)
    }
    let wheelIdle: number | undefined
    let wheelMoved = false
    let contactTransition = false
    let edgeTouch: { x: number; y: number; canGoBack: boolean; canGoForward: boolean } | undefined

    const atScrollEdge = (panel: HTMLElement, direction: number) => direction > 0
      ? panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2
      : panel.scrollTop <= 2
    const atGalleryEdge = (direction: number) => {
      const edge = direction > 0 ? lastGalleryCard : 0
      return motion.current.target === edge && Math.abs(motion.current.position - edge) < .05
    }

    const move = (direction: number) => {
      if (contactTransition) return
      const width = element.clientWidth
      const current = Math.round(element.scrollLeft / width)
      const next = current + direction
      const from = element.children[current]?.id
      const to = element.children[next]?.id
      if (!to) return
      if (to === 'work' && from !== 'end') moveGallery(-lastGalleryCard, true)

      const contactBoundary = (from === 'work' && to === 'end') || (from === 'end' && to === 'work')
      if (contactBoundary && !reducedMotion.matches && document.startViewTransition) {
        contactTransition = true
        const transition = document.startViewTransition(() => {
          element.scrollTo({ left: width * next, behavior: 'instant' })
          updateContact()
        })
        const unlock = () => { contactTransition = false }
        void transition.finished.then(unlock, unlock)
        return
      }
      element.scrollTo({ left: width * next })
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return
      if (contactTransition) {
        event.preventDefault()
        return
      }
      const panel = (event.target as Element).closest<HTMLElement>('.portfolio-panel')
      const inGallery = panel?.id === 'work'
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      if (!inGallery && panel?.id !== 'end' && horizontal) return
      const delta = horizontal ? event.deltaX : event.deltaY
      if (!delta) return
      const direction = Math.sign(delta)
      if (wheelMoved) {
        window.clearTimeout(wheelIdle)
        wheelIdle = window.setTimeout(() => { wheelMoved = false }, 200)
        event.preventDefault()
        return
      }

      if (inGallery && media.matches && (horizontal || !atScrollEdge(panel, direction))) return
      if (inGallery && !media.matches && !atGalleryEdge(direction)) {
        event.preventDefault()
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1
        const width = gallery.current?.clientWidth ?? element.clientWidth
        moveGallery(delta * unit * 2.4 / Math.max(260, width * .57))
        return
      }
      if (panel && !atScrollEdge(panel, direction)) return

      event.preventDefault()
      wheelMoved = true
      wheelIdle = window.setTimeout(() => { wheelMoved = false }, 200)
      move(direction)
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const panel = element.children[Math.round(element.scrollLeft / element.clientWidth)]
      if (media.matches && panel instanceof HTMLElement && panel.id === 'work' && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        const direction = event.key === 'ArrowDown' ? 1 : -1
        if (atScrollEdge(panel, direction)) {
          event.preventDefault()
          move(direction)
        }
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const direction = event.key === 'ArrowRight' ? 1 : -1
      if (panel?.id === 'work' && !media.matches && !atGalleryEdge(direction)) moveGallery(direction)
      else move(direction)
    }

    const onTouchStart = (event: TouchEvent) => {
      edgeTouch = undefined
      if (!media.matches || event.touches.length !== 1) return
      const panel = (event.target as Element).closest<HTMLElement>('.portfolio-panel')
      if (panel?.id !== 'work' && panel?.id !== 'end') return
      const { clientX: x, clientY: y } = event.touches[0]
      edgeTouch = {
        x, y,
        canGoBack: atScrollEdge(panel, -1),
        canGoForward: panel.id === 'work' && atScrollEdge(panel, 1),
      }
    }

    const onTouchEnd = (event: TouchEvent) => {
      const start = edgeTouch
      edgeTouch = undefined
      if (!start || event.type === 'touchcancel' || event.touches.length || event.changedTouches.length !== 1) return
      const touch = event.changedTouches[0]
      const distance = start.y - touch.clientY
      if (Math.abs(distance) <= Math.max(35, Math.abs(start.x - touch.clientX))) return
      if (distance < 0 && start.canGoBack) move(-1)
      if (distance > 0 && start.canGoForward) move(1)
    }

    media.addEventListener('change', onGalleryLayoutChange)
    element.addEventListener('wheel', onWheel, { passive: false })
    element.addEventListener('keydown', onKey)
    element.addEventListener('touchstart', onTouchStart, { passive: true })
    element.addEventListener('touchend', onTouchEnd, { passive: true })
    element.addEventListener('touchcancel', onTouchEnd, { passive: true })
    return () => {
      media.removeEventListener('change', onGalleryLayoutChange)
      contactLink?.removeEventListener('click', openContactCard)
      element.removeEventListener('wheel', onWheel)
      element.removeEventListener('scroll', updateContact)
      window.removeEventListener('resize', updateContact)
      reducedMotion.removeEventListener('change', updateContact)
      cancelAnimationFrame(contactFrame)
      element.removeEventListener('keydown', onKey)
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchend', onTouchEnd)
      element.removeEventListener('touchcancel', onTouchEnd)
      window.clearTimeout(wheelIdle)
      cancelAnimationFrame(fallbackFrame.current)
      fallbackFrame.current = 0
    }
  }, [])

  useEffect(() => {
    const element = track.current
    if (!element) return

    const texture = document.createElement('canvas')
    const size = 768
    texture.width = texture.height = size
    const context = texture.getContext('2d')
    if (!context) return

    context.fillStyle = '#a6b6c6'
    for (let index = 0; index < 950; index++) {
      context.globalAlpha = .22 + Math.random() * .38
      const radius = .65 + Math.random() * .65
      const x = radius + Math.random() * (size - radius * 2)
      const y = radius + Math.random() * (size - radius * 2)
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
    }

    element.style.setProperty('--portfolio-particles', `url(${texture.toDataURL()})`)
    return () => {
      element.style.removeProperty('--portfolio-particles')
    }
  }, [])

  useEffect(() => {
    if (!mobileGallery || typeof IntersectionObserver === 'undefined') return
    const cards = gallery.current?.querySelectorAll<HTMLElement>('.work-card')
    if (!cards?.length) return

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < 0.15) continue
        entry.target.setAttribute('data-reveal', 'visible')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.15 })

    for (const card of cards) {
      card.dataset.reveal = 'pending'
      observer.observe(card)
    }

    return () => {
      observer.disconnect()
      for (const card of cards) delete card.dataset.reveal
    }
  }, [mobileGallery])

  return (
    <>
      <a className="skip" href="#main">본문으로 이동</a>
      <header className="topbar" id="top">
        <div className="wrap header-content">
          <a className="wordmark" href="#home" aria-label="Hong Juhee home" lang="en">Juhee</a>
          <nav aria-label="Main navigation" lang="en">
            <a href="#about">About</a>
            <a href="#work" onClick={() => moveGallery(-lastGalleryCard, true)}>Work</a>
            <a href="#end" onClick={() => moveGallery(lastGalleryCard, true)}>Contact</a>
          </nav>
        </div>
      </header>
      <main id="main" className="portfolio-track" ref={track} tabIndex={0}>
        <section id="home" className="hero portfolio-panel" aria-labelledby="name">
          <video
            className="hero-visual"
            src={import.meta.env.BASE_URL + 'hero-video.mp4'}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
          <div className="hero-content">
            <div>
              <h1 id="name" lang="en">HONG JUHEE</h1>
              <p lang="en">I build the interfaces people use and the systems behind them.</p>
            </div>
            <div className="hero-navigation">
              <a className="panel-link" href="#about" aria-label="View all, starting with About" lang="en">View all <span aria-hidden="true">→</span></a>
              <p className="hero-scroll-hint" lang="en">
                <span className="hero-scroll-wheel">Scroll <span aria-hidden="true">↓</span></span>
                <span className="hero-scroll-touch">Swipe left <span aria-hidden="true">←</span></span>
              </p>
            </div>
          </div>
        </section>
        <section id="about" className="portfolio-panel" aria-label="소개, 회사 경력 및 교육 이력">
          <div className="wrap panel-content">
            {mobileGallery && <p className="mobile-scroll-hint about-scroll-hint" lang="en">Scroll down <span aria-hidden="true">↓</span></p>}
            <div className="profile-section">
              <div className="profile-bio">
                <img className="profile-portrait" src={import.meta.env.BASE_URL + 'juhee-portrait.jpg'} alt="홍주희 프로필 사진" width={1280} height={1597} loading="lazy" />
                <div className="profile-identity">
                  <h2>홍주희</h2>
                  <time dateTime="2003-10-08">2003.10.08</time>
                  <section className="profile-academics" aria-labelledby="academics-heading">
                    <h3 className="profile-history-heading" id="academics-heading">학력</h3>
                    <ul className="profile-schools">
                      <li><strong>공군사관학교</strong><span>2023.03 ~ 2024.02 중퇴</span></li>
                      <li><strong>용인홍천고등학교</strong><span>2019~2022 졸업</span></li>
                    </ul>
                  </section>
                </div>
              </div>
              <div>
                <section className="profile-career" aria-labelledby="career-heading">
                  <h3 className="profile-history-heading" id="career-heading">근무 이력</h3>
                  <ul className="career-list">
                    {career.map(({ company, period, role, responsibilities }) => (
                      <li key={company}>
                        <div><strong>{company}</strong><span className="career-period">{period}</span></div>
                        <p>{role}</p>
                        <ul className="career-responsibilities">
                          {responsibilities.map(responsibility => <li key={responsibility}>{responsibility}</li>)}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
            <section className="profile-education" aria-labelledby="education-heading">
              <div>
                <h3 className="profile-history-heading" id="education-heading">교육 이력</h3>
                <ul className="career-list">
                  <li>
                    <div><strong>이젠아카데미</strong><span className="career-period">· 2025.12–2026.05</span></div>
                    <p>UX/UI 및 프론트엔드 과정 수료</p>
                    <ul className="career-responsibilities">
                      <li>사용자 흐름 설계, 반응형 UI 구현, React 기반 팀 프로젝트 수행</li>
                    </ul>
                  </li>
                </ul>
              </div>
            </section>
            {mobileGallery && <p className="mobile-scroll-hint" lang="en">Swipe left for Work <span aria-hidden="true">←</span></p>}
          </div>
        </section>
        <section id="work" className="portfolio-panel work-gallery" aria-label="프로젝트">
          {mobileGallery && <p className="mobile-scroll-hint" lang="en">Scroll down for projects <span aria-hidden="true">↓</span></p>}
          <div
            className="work-grid"
            ref={gallery}
            onPointerDown={event => {
              if (mobileGallery || !event.isPrimary || event.button !== 0) return
              gesture.current = { start: event.clientX, last: event.clientX, time: event.timeStamp, velocity: 0 }
              suppressClick.current = false
            }}
            onPointerMove={event => {
              const drag = gesture.current
              if (!drag || !event.isPrimary || (!suppressClick.current && Math.abs(drag.start - event.clientX) < 6)) return
              if (!suppressClick.current) {
                event.currentTarget.setPointerCapture(event.pointerId)
                motion.current.target = motion.current.position
                motion.current.velocity = 0
              }
              suppressClick.current = true

              const delta = (drag.last - event.clientX) / Math.max(240, event.currentTarget.clientWidth * .55)
              const elapsed = Math.max(8, event.timeStamp - drag.time)
              drag.last = event.clientX
              drag.time = event.timeStamp
              drag.velocity = delta / elapsed
              moveGallery(delta, true)
            }}
            onPointerUp={event => {
              const drag = gesture.current
              gesture.current = null
              if (drag && suppressClick.current && event.timeStamp - drag.time < 90) {
                moveGallery(Math.max(-.65, Math.min(.65, drag.velocity * 155)))
              }
            }}
            onPointerCancel={() => { gesture.current = null }}
            onPointerLeave={() => { if (!suppressClick.current) gesture.current = null }}
            onClickCapture={event => {
              if (!suppressClick.current) return
              event.stopPropagation()
              suppressClick.current = false
            }}
          >
            {!mobileGallery && <><GallerySurface
              cards={galleryProjects}
              motionRef={motion}
              onReady={onRendererReady}
              onOpen={(id, scene) => {
                const project = galleryProjects.find(item => item.id === id)
                if (project) setProjectDetail({ project, scene })
              }}
            />
            <svg className="gallery-optics" width="0" height="0" aria-hidden="true">
              <defs>
                <filter id="gallery-bend" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
                  <feImage href={import.meta.env.BASE_URL + 'gallery-curvature.png'} preserveAspectRatio="none" result="curve" />
                  <feDisplacementMap in="SourceGraphic" in2="curve" scale="86" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <filter id="gallery-hover-dent" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
                  <feImage href={import.meta.env.BASE_URL + 'gallery-curvature.png'} preserveAspectRatio="none" result="curve" />
                  <feDisplacementMap in="SourceGraphic" in2="curve" scale="86" xChannelSelector="R" yChannelSelector="G" result="curved" />
                  <feImage href={import.meta.env.BASE_URL + 'gallery-hover-dent.png'} preserveAspectRatio="none" result="dent" />
                  <feDisplacementMap in="curved" in2="dent" scale="66" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
            </svg></>}
            {galleryProjects.map((project, index) => {
              const offset = index - galleryLayoutPosition(galleryPosition, lastGalleryCard)
              const hidden = !mobileGallery && Math.abs(offset) > 1.7
              const bend = Math.min(.063, .037 + Math.abs(offset) * .015)
              const skew = Math.max(-.028, Math.min(.028, offset * .024))
              return (
                <article
                  className="work-card"
                  key={project.id}
                  aria-hidden={hidden}
                  style={mobileGallery ? undefined : { transform: `translate3d(calc(${offset * 100 - 50}% + ${offset * 10}px), -50%, 0)` }}
                >
                  {!mobileGallery && <svg className="gallery-optics" width="0" height="0" aria-hidden="true">
                    <clipPath id={`card-curve-${project.id}`} clipPathUnits="objectBoundingBox">
                      <path d={`M .035 ${bend + skew} Q .5 ${-bend / 2} .965 ${bend - skew}
                        Q 1 ${bend - skew + .012} 1 ${bend - skew + .07}
                        L 1 ${1 - bend - skew - .07}
                        Q 1 ${1 - bend - skew - .012} .965 ${1 - bend - skew}
                        Q .5 ${1 + bend / 2} .035 ${1 - bend + skew}
                        Q 0 ${1 - bend + skew - .012} 0 ${1 - bend + skew - .07}
                        L 0 ${bend + skew + .07} Q 0 ${bend + skew + .012} .035 ${bend + skew} Z`} />
                    </clipPath>
                  </svg>}
                  <button
                    type="button"
                    className="work-card-link"
                    style={mobileGallery ? undefined : { clipPath: `url(#card-curve-${project.id})` }}
                    tabIndex={hidden ? -1 : 0}
                    aria-haspopup="dialog"
                    onClick={() => setProjectDetail({ project, scene: null })}
                  >
                    <span className="work-thumb" aria-hidden="true">
                      {project.screen && <>
                        <DemoImage file={project.screen} alt="" />
                        {!mobileGallery && <span className="work-thumb-dent"><DemoImage file={project.screen} alt="" /></span>}
                      </>}
                    </span>
                    <span className="work-card-title">
                      <strong>{project.title}</strong>

                    </span>
                    <span className="metadata">{project.period}</span>
                  </button>
                </article>
              )
            })}
          </div>
          {mobileGallery && <p className="mobile-scroll-hint" lang="en">Swipe left for Contact <span aria-hidden="true">←</span></p>}
        </section>
        <section id="end" className="portfolio-panel contact-panel" tabIndex={-1} aria-labelledby="contact-title">
          <div className="contact-guide" aria-hidden="true"><span /></div>
          <div className="contact-stack" aria-hidden="true">
            {galleryProjects.map((project, index) => {
              if (!project.screen) return null
              const order = index / Math.max(1, lastGalleryCard)
              const quadrant = index % 4
              const row = Math.floor(index / 4)
              const x = (quadrant === 0 || quadrant === 3 ? -1 : 1) * (24 + row * 6)
              const y = (quadrant < 2 ? -1 : 1) * (17 + row * 8)
              return (
                <img key={project.id} src={screenUrl(project.screen)} alt=""
                  style={{
                    '--stagger': .15 + order * .45,
                    '--travel': .12,
                    '--start-x': `${x}vw`,
                    '--start-y': `${y}vh`,
                    '--stack-x': `${(order - .5) * 5}vw`,
                    '--stack-angle': `${(order - .5) * 18}deg`,
                  } as CSSProperties} />
              )
            })}
          </div>
          <div className="contact-content">
            <h2 id="contact-title" lang="en">Contact</h2>
            <article className="contact-card" onAnimationEnd={event => {
              const panel = event.currentTarget.closest<HTMLElement>('.contact-panel')
              if (event.animationName === 'contact-card-ring' && panel?.dataset.cardIntro === 'playing') {
                panel.dataset.cardIntro = 'done'
              }
            }}>
              <header className="contact-card-heading">
                <h3>Juhee Hong</h3>
                <p>Web Developer</p>
              </header>
              <img src={import.meta.env.BASE_URL + 'juhee-portrait.jpg'} alt="홍주희 프로필 사진" />
              <div className="contact-actions">
                <a href={profile} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a href={`mailto:${contactEmail}`} aria-label="CONTACT, 메일 보내기">Contact!</a>
              </div>
            </article>
          </div>
        </section>
      </main>
      {projectDetail && <ProjectDialog project={projectDetail.project} scene={projectDetail.scene} close={() => setProjectDetail(null)} />}
    </>
  )
}

export default App
