// A fixed palette of 7 warm name-tag colors. Edit these freely later —
// each entry has a light background plus a darker text color from the same
// warm family, so the name stays readable on the tag.
export const NAME_COLORS = [
  { bg: '#ffe0cc', text: '#c2410c' }, // peach
  { bg: '#fdebc8', text: '#b45309' }, // apricot
  { bg: '#fbe8a6', text: '#a16207' }, // honey / amber
  { bg: '#ffd5cb', text: '#d23f2e' }, // coral
  { bg: '#ffd6e0', text: '#be123c' }, // rose
  { bg: '#ecd5c0', text: '#92400e' }, // clay
  { bg: '#ffd3d3', text: '#c0392b' }, // soft red
]

// Neutral tag used for older items that have no name.
export const NEUTRAL_COLOR = { bg: '#ece7e1', text: '#6b6155' }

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
