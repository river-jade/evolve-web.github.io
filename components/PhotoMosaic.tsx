'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cx } from 'lib/cx'
import { LightboxOverlay } from './ImageLightbox'

export type MosaicPhoto = {
  src: string
  alt: string
  /** Which part of the photo to keep when it is cropped, e.g. "50% 30%" */
  position?: string
}

/**
 * Five photos in a collage: the first is large, the other four sit beside it
 * (below it on phones). Clicking one opens it full screen.
 */
export function PhotoMosaic({ photos }: { photos: MosaicPhoto[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setOpenIndex(i)}
            aria-label={`Enlarge photo: ${photo.alt}`}
            className={cx(
              'group relative block overflow-hidden rounded-md cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-sand',
              i === 0 ? 'col-span-2 md:row-span-2 aspect-[4/3] md:aspect-auto' : 'aspect-[4/3]',
            )}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={
                i === 0
                  ? '(min-width: 1280px) 576px, (min-width: 768px) 50vw, 100vw'
                  : '(min-width: 1280px) 288px, (min-width: 768px) 25vw, 50vw'
              }
              style={{ objectPosition: photo.position }}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {openIndex !== null && (
        <LightboxOverlay
          images={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  )
}
