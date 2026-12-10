import { TOWNS, distanceKm, formatKm } from '../lib/towns'

// Map preview of a load's route: OpenStreetMap tiles drawn into one SVG, with the
// pickup and delivery towns marked and a dashed straight line between them.
// No map library: we work out which tiles to show ourselves (Web Mercator).
// Tiles come from tile.openstreetmap.org (allowed in vercel.json's Content-Security-Policy).
const TILE = 256
const W = 640
const H = 300
const PAD_X = 110 // room for a town label either side of a marker
const PAD_Y = 55

function project([lat, lon], z) {
  const n = TILE * 2 ** z
  const s = Math.sin((lat * Math.PI) / 180)
  return [((lon + 180) / 360) * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]
}

export default function RouteMap({ from, to }) {
  const a = TOWNS[from]
  const b = TOWNS[to]
  if (!a || !b) return null

  // The closest zoom that still fits both towns with room for their labels.
  let z = 11
  for (; z > 5; z--) {
    const [ax, ay] = project(a, z)
    const [bx, by] = project(b, z)
    if (Math.abs(ax - bx) <= W - 2 * PAD_X && Math.abs(ay - by) <= H - 2 * PAD_Y) break
  }
  const pa = project(a, z)
  const pb = project(b, z)
  const left = (pa[0] + pb[0]) / 2 - W / 2
  const top = (pa[1] + pb[1]) / 2 - H / 2

  const tiles = []
  for (let tx = Math.floor(left / TILE); tx * TILE < left + W; tx++) {
    for (let ty = Math.floor(top / TILE); ty * TILE < top + H; ty++) {
      tiles.push({ tx, ty, x: tx * TILE - left, y: ty * TILE - top })
    }
  }

  const A = [pa[0] - left, pa[1] - top]
  const B = [pb[0] - left, pb[1] - top]
  const same = from === to
  const km = formatKm(distanceKm(from, to))
  // Label the northern town above its marker and the southern one below, so they never overlap.
  const above = (p, q) => p[1] <= q[1]

  return (
    <figure className="route-map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={same ? `Map of ${from}` : `Map from ${from} to ${to}`}>
        <rect width={W} height={H} fill="#e8efe6" />
        {tiles.map((t) => (
          <image key={`${t.tx}-${t.ty}`} href={`https://tile.openstreetmap.org/${z}/${t.tx}/${t.ty}.png`} x={t.x} y={t.y} width={TILE} height={TILE} />
        ))}
        <rect width={W} height={H} fill="#174d35" opacity="0.06" />
        {!same && (
          <>
            <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#fff" strokeWidth="7" strokeLinecap="round" />
            <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#174d35" strokeWidth="3.5" strokeDasharray="9 7" strokeLinecap="round" />
          </>
        )}
        <Marker p={A} label={`Pickup · ${from}`} color="#174d35" above={same || above(A, B)} />
        {!same && <Marker p={B} label={`Delivery · ${to}`} color="#f2a541" above={!above(A, B)} />}
      </svg>
      <figcaption>
        <span>
          {same ? `Pickup and delivery in ${from}` : <>{from} to {to}{km && <> · {km} in a straight line</>}</>}
        </span>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
      </figcaption>
    </figure>
  )
}

function Marker({ p, label, color, above }) {
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r="13" fill={color} opacity="0.22" />
      <circle cx={p[0]} cy={p[1]} r="7.5" fill={color} stroke="#fff" strokeWidth="3" />
      <text x={p[0]} y={above ? p[1] - 20 : p[1] + 32} textAnchor="middle" className="route-map-label">{label}</text>
    </g>
  )
}
