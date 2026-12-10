// Approximate centre of each pilot town (latitude, longitude), for the map preview
// and rough distances. FarmHaul only stores the town name, never an exact address.
// Add a line here when a town is added to PILOT_AREAS in constants.js.
export const TOWNS = {
  Aburi: [5.848, -0.175],
  Accra: [5.6037, -0.187],
  'Cape Coast': [5.1053, -1.2466],
  Ejura: [7.3856, -1.3562],
  Ho: [6.6008, 0.4713],
  Kintampo: [8.0563, -1.7306],
  Koforidua: [6.0941, -0.2591],
  Kumasi: [6.6885, -1.6244],
  Nkoranza: [7.565, -1.704],
  Nsawam: [5.8089, -0.3503],
  Sunyani: [7.3349, -2.3123],
  Takoradi: [4.8845, -1.7554],
  Tamale: [9.4008, -0.8393],
  Techiman: [7.5862, -1.9395],
  Tema: [5.6698, -0.0166],
  Wenchi: [7.7392, -2.1046],
}

// Straight-line ("as the crow flies") distance in km between two towns, or null
// if either is unknown. The road is longer, so the app always calls this approximate.
export function distanceKm(from, to) {
  const a = TOWNS[from]
  const b = TOWNS[to]
  if (!a || !b) return null
  const rad = Math.PI / 180
  const dLat = (b[0] - a[0]) * rad
  const dLon = (b[1] - a[1]) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

// "about 210 km" (rounded to 5 km), "under 5 km", or null.
export function formatKm(km) {
  if (km == null) return null
  if (km < 5) return 'under 5 km'
  return `about ${Math.round(km / 5) * 5} km`
}
