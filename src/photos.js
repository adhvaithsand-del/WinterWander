// Ship the card photos with the app so opening a ranking needs no image requests.
const cards = import.meta.glob('./thumbs/*.webp', { eager: true, query: '?inline', import: 'default' })

export function photo(id) {
  return cards[`./thumbs/${id}.webp`] ?? `/images/${id}.webp`
}

// Keep the same landscape visible while the full-size photo loads or if it fails.
export function backdrop(id) {
  return `url("/images/${id}.webp"), url("${photo(id)}")`
}
