// Evolve colour tokens: the one place colour values live.
//
// tailwind.config.ts turns each entry into a CSS variable on :root
// (`--ground: #F5EBD7` plus `--ground-rgb: 245 235 215` for opacity
// modifiers) and a Tailwind colour (`bg-ground`, `text-surface/80`, ...).
// Code that can't read CSS variables, like the OG image route, imports
// this file directly. To try a new palette, change values here only.
//
// Rules from brand/brand-guide.md: forest carries all text on light grounds.
// The warm accents are highlights, never text on ground or surface; text on
// top of them is on-accent. Body text must stay at 4.5:1 or better.

const forest = '#123D32'
const clay = '#DA8A5F' // between rustic coral (#C1725C) and sun (#F4A261)

export const colors = {
  // Greens
  forest, // text on light grounds, the first arm of the spiral
  sage: '#5C8A6E', // large quiet shapes
  leaf: '#A7C7A0', // light green fills, forest text only

  // Roles
  ground: '#F5EBD7', // Sand: the page
  surface: '#FBF6EA', // Paper: cards and panels, and text on dark
  'accent-warm': clay, // highlight on dark, spiral arm on dark
  'accent-hot': clay, // highlight on light, spiral arm on light
  'on-accent': '#08201A', // text on the accents: forest on clay is only 4.47:1
  'dark-alt': forest, // primary buttons, dark bands, photo overlays
  'dark-alt-hover': '#2B4A42', // hover state for dark-alt buttons
  'label-on-dark': '#A7C7A0', // small labels on dark-alt; leaf unless a palette needs more contrast

  // Text and lines on light grounds
  'ink-soft': '#2B4A42', // secondary body text
  label: '#2F5646', // small uppercase labels
  line: '#E5D8BC', // hairlines and card borders

  white: '#FFFFFF', // form fields
} as const

// How strongly dark-alt is laid over photos behind surface text (hero).
// Raise it if a palette's dark-alt is lighter, so the worst case (surface
// text over a white sky) stays at 4.5:1.
export const photoOverlayOpacity = 0.7

export type ColorName = keyof typeof colors

/** "#F5EBD7" -> "245 235 215", for rgb(var(--x-rgb) / <alpha>) */
export function hexToRgbChannels(hex: string): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(' ')
}
