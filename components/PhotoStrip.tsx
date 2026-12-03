'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cx } from 'lib/cx'

export type StripPhoto = {
  src: string
  alt: string
  /** The photo file's size in pixels, used for its shape */
  width: number
  height: number
}

/**
 * An edge-to-edge strip of photos that drifts slowly sideways in a loop, with
 * a pause button. For people who ask for less motion it stays still and
 * scrolls by hand instead.
 */
export function PhotoStrip({ photos }: { photos: StripPhoto[] }) {
  const [paused, setPaused] = useState(false)

  // The list is drawn twice, so the loop can restart without a visible jump.
  const renderPhotos = (isCopy: boolean) => (
    <div className={cx('photo-strip-set', isCopy && 'photo-strip-copy')} aria-hidden={isCopy || undefined}>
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
            sizes={`(min-width: 768px) ${Math.ceil((288 * photo.width) / photo.height)}px, ${Math.ceil((208 * photo.width) / photo.height)}px`}
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )

  return (
    <section aria-label="Photos from the festival" className="relative bg-ground py-3">
      <div className="photo-strip" data-paused={paused || undefined}>
        <div className="photo-strip-track">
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
