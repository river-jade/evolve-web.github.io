'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { cx } from 'lib/cx'

export type StripPhoto = {
  src: string
  alt: string
  /** The photo file's size in pixels, used for its shape */
  width: number
  height: number
}

/** One full set of photos drifts past in this many seconds */
const DRIFT_SECONDS = 120
/** How quickly a flick slows down: higher stops sooner */
const FRICTION = 4
/** Fastest flick, in px per second; it coasts at most this / FRICTION px */
const MAX_FLICK_SPEED = 3000
/** A flick's speed is measured over this many ms of the drag's end */
const FLICK_WINDOW_MS = 100

/**
 * An edge-to-edge strip of photos that drifts slowly sideways in a loop, with
 * a pause button. It can be dragged with a mouse or finger, or swiped with a
 * trackpad, and coasts briefly after a flick. For people who ask for less
 * motion it stays still until moved by hand, and doesn't coast.
 */
export function PhotoStrip({ photos }: { photos: StripPhoto[] }) {
  const [paused, setPaused] = useState(false)
  const [dragging, setDragging] = useState(false)

  const stripRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const setRef = useRef<HTMLDivElement>(null)

  // Read by the animation loop, so kept in refs rather than state
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const motion = useRef({
    offset: 0, // px, always in (-setWidth, 0]
    velocity: 0, // px per second, from a drag or flick
    setWidth: 0,
    dragging: false,
    pointerId: -1,
    lastX: 0,
    /** Recent pointer positions, for measuring a flick */
    samples: [] as { x: number; time: number }[],
    reducedMotion: false,
  })

  useEffect(() => {
    const m = motion.current
    const strip = stripRef.current
    const track = trackRef.current
    const set = setRef.current
    if (!strip || !track || !set) return

    // The list is drawn twice; moving by one set's width looks like no move at all
    const measure = () => {
      m.setWidth = set.offsetWidth
    }
    measure()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(set)

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const readReducedMotion = () => {
      m.reducedMotion = reducedMotionQuery.matches
    }
    readReducedMotion()
    reducedMotionQuery.addEventListener('change', readReducedMotion)

    let frame = 0
    let previous = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.1) // seconds; capped after a hidden tab
      previous = now

      if (!m.dragging && m.setWidth > 0) {
        const driftSpeed = m.reducedMotion || pausedRef.current ? 0 : m.setWidth / DRIFT_SECONDS
        if (!m.reducedMotion && Math.abs(m.velocity) > Math.max(driftSpeed, 5)) {
          // Coast after a flick, then hand back to the drift
          m.offset += m.velocity * dt
          m.velocity *= Math.exp(-FRICTION * dt)
        } else {
          m.velocity = 0
          m.offset -= driftSpeed * dt
        }
      }

      if (m.setWidth > 0) {
        m.offset = ((m.offset % m.setWidth) - m.setWidth) % m.setWidth
      }
      track.style.transform = `translate3d(${m.offset}px, 0, 0)`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    // Two-finger sideways swipes on a trackpad move the strip; up and down still scroll the page
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault() // also stops the swipe going back a page in some browsers
      m.offset -= event.deltaX
      m.velocity = 0
    }
    strip.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      reducedMotionQuery.removeEventListener('change', readReducedMotion)
      strip.removeEventListener('wheel', onWheel)
    }
  }, [])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const m = motion.current
    m.dragging = true
    m.pointerId = event.pointerId
    m.lastX = event.clientX
    m.samples = [{ x: event.clientX, time: event.timeStamp }]
    m.velocity = 0
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current
    if (!m.dragging || event.pointerId !== m.pointerId) return
    m.offset += event.clientX - m.lastX
    m.lastX = event.clientX
    m.samples.push({ x: event.clientX, time: event.timeStamp })
    while (m.samples.length > 2 && event.timeStamp - m.samples[0].time > FLICK_WINDOW_MS) {
      m.samples.shift()
    }
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current
    if (!m.dragging || event.pointerId !== m.pointerId) return
    m.dragging = false
    // The flick is the speed over the drag's last moments. Held still before
    // letting go, or one sudden jump, gives little or none.
    const first = m.samples[0]
    const last = m.samples[m.samples.length - 1]
    const recent = event.timeStamp - last.time < FLICK_WINDOW_MS
    const span = Math.max(last.time - first.time, FLICK_WINDOW_MS / 2) / 1000
    const speed = recent ? (last.x - first.x) / span : 0
    m.velocity = Math.max(-MAX_FLICK_SPEED, Math.min(MAX_FLICK_SPEED, speed))
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setDragging(false)
  }

  // The list is drawn twice, so the loop can restart without a visible jump.
  const renderPhotos = (isCopy: boolean) => (
    <div
      ref={isCopy ? undefined : setRef}
      className={cx('photo-strip-set', isCopy && 'photo-strip-copy')}
      aria-hidden={isCopy || undefined}
    >
      {photos.map((photo) => (
        <div
          key={photo.src}
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
          className="photo-strip-photo relative shrink-0 overflow-hidden rounded-md bg-leaf/50"
        >
          {/* Loaded up front: lazy loading would show blanks as photos drift in */}
          <Image
            src={photo.src}
            alt={isCopy ? '' : photo.alt}
            fill
            loading="eager"
            draggable={false}
            sizes={`(min-width: 768px) ${Math.ceil((288 * photo.width) / photo.height)}px, ${Math.ceil((208 * photo.width) / photo.height)}px`}
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )

  return (
    <section aria-label="Photos from the festival" className="relative bg-ground py-3">
      <div
        ref={stripRef}
        className={cx('photo-strip', dragging && 'is-dragging')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <div ref={trackRef} className="photo-strip-track">
          {renderPhotos(false)}
          {renderPhotos(true)}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Play the moving photos' : 'Pause the moving photos'}
        className="photo-strip-toggle absolute bottom-6 right-4 flex h-11 w-11 items-center justify-center rounded-pill bg-dark-alt/70 text-surface transition-colors hover:bg-dark-alt"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}
        </svg>
      </button>
    </section>
  )
}
