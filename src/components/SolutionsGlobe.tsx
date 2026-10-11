import { americaLand, africaLand } from '../data/globeLand'
import { categories, categoryOf, ventures } from '../data/portfolio'

const places = [
  { name: 'El Salvador', lon: -89.2, lat: 13.7, projects: [0, 1, 4] },
  { name: 'Mexico', lon: -99.1, lat: 19.4, projects: [1] },
  { name: 'Guatemala', lon: -90.5, lat: 14.6, projects: [1] },
  { name: 'Honduras', lon: -87.2, lat: 14.1, projects: [1] },
  { name: 'Colombia', lon: -74.1, lat: 4.7, projects: [1] },
  { name: 'Ghana', lon: -0.2, lat: 5.6, projects: [5] },
]

export default function SolutionsGlobe({ active }: { active: number }) {
  const africa = active === 5
  const color =
    active < 0 ? '#9bd6f7' : categoryOf(ventures[active].categoryId).color
  const caption =
    active === 2
      ? 'Central America'
      : active === 3
        ? 'Safer digital conversations'
        : active < 0
          ? 'Local challenges. Global possibility.'
          : places
              .filter((p) => p.projects.includes(active))
              .map((p) => p.name)
              .join(' / ')
  return (
    <aside className="solutions-globe" aria-label="Project geography">
      <div className="globe-heading">
        <span>NovaGen / Connected impact</span>
        <span>01 — 06</span>
      </div>
      <svg
        viewBox="0 0 600 600"
        role="img"
        aria-label={
          africa
            ? 'Earth centered on West Africa, highlighting Ghana'
            : 'Earth centered on the Americas'
        }
      >
        <defs>
          <radialGradient id="ocean" cx="35%" cy="30%" r="75%">
            <stop stopColor="#12354d" />
            <stop offset=".7" stopColor="#081b30" />
            <stop offset="1" stopColor="#030a14" />
          </radialGradient>
          <radialGradient id="atmosphere">
            <stop offset=".83" stopColor="#75cfff" stopOpacity="0" />
            <stop offset=".87" stopColor="#75cfff" stopOpacity=".18" />
            <stop offset="1" stopColor="#75cfff" stopOpacity="0" />
          </radialGradient>
          <clipPath id="earth-clip">
            <circle cx="300" cy="300" r="260" />
          </clipPath>
        </defs>
        <circle cx="300" cy="300" r="298" fill="url(#atmosphere)" />
        <circle
          cx="300"
          cy="300"
          r="260"
          fill="url(#ocean)"
          stroke="#7ac8ee"
          strokeOpacity=".45"
        />
        <g clipPath="url(#earth-clip)">
          <g fill="none" stroke="#78b9d7" strokeOpacity=".12" strokeWidth=".7">
            {[65, 150, 220].map((r) => (
              <ellipse key={r} cx="300" cy="300" rx={r} ry="260" />
            ))}
            {[140, 220, 300, 380, 460].map((y) => (
              <ellipse key={y} cx="300" cy={y} rx="260" ry="24" />
            ))}
          </g>
          <path
            d={africa ? africaLand : americaLand}
            fill="#22465a"
            stroke="#78bad2"
            strokeOpacity=".6"
            strokeWidth=".65"
            strokeLinejoin="round"
          />
          {places
            .filter((p) => africa === (p.name === 'Ghana'))
            .map((place) => {
              const lat = (place.lat * Math.PI) / 180,
                lon = ((place.lon - (africa ? -10 : -80)) * Math.PI) / 180,
                tilt = Math.PI / 12
              const x = 300 + 260 * Math.cos(lat) * Math.sin(lon)
              const y =
                300 -
                260 *
                  (Math.cos(tilt) * Math.sin(lat) -
                    Math.sin(tilt) * Math.cos(lat) * Math.cos(lon))
              const on = active < 0 || place.projects.includes(active)
              return (
                <g
                  key={place.name}
                  opacity={on ? 1 : 0.25}
                  fill={on ? color : '#9bd6f7'}
                >
                  <title>{place.name}</title>
                  <circle cx={x} cy={y} r="10" fillOpacity=".16" />
                  <circle
                    cx={x}
                    cy={y}
                    r="3"
                    stroke="#e8f7ff"
                    strokeWidth="1"
                  />
                </g>
              )
            })}
        </g>
        <path d="M40 490H140M460 110H560" stroke="#9bd6f7" strokeOpacity=".4" />
      </svg>
      <div className="globe-caption">
        <span className="eye">{africa ? 'West Africa' : 'The Americas'}</span>
        <p>{caption}</p>
      </div>
      <div className="globe-key">
        {categories.map((c) => (
          <i key={c.id} style={{ background: c.color }} />
        ))}
        <span>Technology with a local purpose</span>
      </div>
    </aside>
  )
}
