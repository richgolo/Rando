import { produceKey } from './produceMatch'

// Every src/assets/produce-<key>.jpg, keyed by <key>. The images are only
// downloaded when a page actually shows them.
const PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/produce-*.jpg', { eager: true, import: 'default' }))
    .map(([path, url]) => [path.match(/produce-(.+)\.jpg$/)[1], url]),
)

// A photo for what the farmer typed; the mixed-produce photo if we have none.
export function producePhoto(name = '') {
  return PHOTOS[produceKey(name)] ?? PHOTOS.mixed
}
