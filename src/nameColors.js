// A fixed palette of 7 name-tag colors. Each entry has a pale background
// plus a darker text color from the same family, so the name stays readable
// on the tag.
//
// The actual color values live in src/index.css as design tokens
// (--tag-1-bg, --tag-1-text, ...). Keeping them there means each tag can
// have a light-mode and a dark-mode version. Edit the colors in index.css.
export const NAME_COLORS = [
  { bg: 'var(--tag-1-bg)', text: 'var(--tag-1-text)' }, // persimmon
  { bg: 'var(--tag-2-bg)', text: 'var(--tag-2-text)' }, // honey
  { bg: 'var(--tag-3-bg)', text: 'var(--tag-3-text)' }, // olive
  { bg: 'var(--tag-4-bg)', text: 'var(--tag-4-text)' }, // teal
  { bg: 'var(--tag-5-bg)', text: 'var(--tag-5-text)' }, // blueberry
  { bg: 'var(--tag-6-bg)', text: 'var(--tag-6-text)' }, // plum
  { bg: 'var(--tag-7-bg)', text: 'var(--tag-7-text)' }, // raspberry
]

// Neutral tag used for older items that have no name.
export const NEUTRAL_COLOR = {
  bg: 'var(--tag-neutral-bg)',
  text: 'var(--tag-neutral-text)',
}

// Pick a color for a name. The SAME name always gets the SAME color (no
// randomness), so it's stable across refreshes and identical on every device.
export function getNameColor(name) {
  if (!name) {
    return NEUTRAL_COLOR
  }

  // Normalize so "Sam" and "sam" match, then build a simple, stable hash
  // by combining each character's code.
  const key = name.trim().toLowerCase()
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) | 0 // | 0 keeps it a 32-bit integer
  }

  // Map the hash onto one of the 7 colors.
  const index = Math.abs(hash) % NAME_COLORS.length
  return NAME_COLORS[index]
}
