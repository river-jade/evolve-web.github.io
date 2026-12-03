import Link from 'next/link'

export function Hero() {
  return (
    <div className="hero relative w-full flex items-center justify-center overflow-hidden bg-dark-alt text-surface">
      {/* Background photo */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('/images/bell-park-2025/image-4.jpg')",
          backgroundSize: 'cover',
          // Keep the treetops and sky; any crop comes off the bottom
          backgroundPosition: 'center top'
        }}
      />

      {/* dark-alt laid over the photo (--photo-overlay-opacity) so surface text reads clearly */}
      <div
        className="absolute inset-0 z-10"
        style={{ backgroundColor: 'rgb(var(--dark-alt-rgb) / var(--photo-overlay-opacity))' }}
      />

      {/* Content */}
      <div className="relative z-20 text-center px-6 max-w-4xl mx-auto flex flex-col items-center gap-6 pt-28 pb-10 md:pb-14">
        <h1 className="font-display text-heading-1 sm:text-display lg:text-[72px] lg:leading-[1.05] text-surface">
          Come as a participant,<br className="hidden sm:inline" />{' '}
          leave as a contributor.
        </h1>

        <p className="text-body sm:text-xl text-surface max-w-2xl">
          <span className="block text-[clamp(18px,5.8vw,22px)] leading-tight sm:text-[32px] mb-2">
            Community. Culture. Movement.
          </span>
          Co-creating a more beautiful world.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Link href="/mar-2026" className="btn btn-warm px-8 py-4 text-lg">
            Explore Festival 2026
          </Link>
          <Link href="/values" className="btn btn-on-dark px-8 py-4 text-lg">
            Our Values
          </Link>
        </div>
      </div>
    </div>
  )
}
