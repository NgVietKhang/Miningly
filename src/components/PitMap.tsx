import { useState } from 'react'
import { Plus } from 'lucide-react'
import image from '../assets/an-son.webp'
import { Dialog } from './shared'
import './pit-map.css'

const points = [
  {
    id: 'bench',
    name: 'Bench',
    text: 'Benches divide the pit wall into steps. Each provides a working surface for drilling, loading and hauling. Geology and equipment influence bench height and width.',
  },
  {
    id: 'road',
    name: 'Haul road',
    text: 'Trucks use this road to carry ore to the plant and waste to the dump. Haul distances usually increase as the pit deepens. The sample assumes a constant mining cost per tonne moved.',
  },
  {
    id: 'floor',
    name: 'Pit floor',
    text: 'The pit floor is the lowest working surface at a given stage of mining. To reach deeper ore, miners must strip the overlying waste and maintain a safe route down.',
  },
]

export function PitMap() {
  const [failed, setFailed] = useState(false)
  if (failed)
    return (
      <section className="pit-terms" aria-label="Open-pit mine terms">
        <p>Mine illustration unavailable. Explore the mine terms below.</p>
        {points.map(({ id, name, text }) => (
          <Dialog key={id} className="outline-button" title={name} trigger={name}>
            <p>{text}</p>
          </Dialog>
        ))}
      </section>
    )

  return (
    <figure className="pit-map" aria-label="Open-pit mine illustration">
      <img
        src={image}
        onError={() => setFailed(true)}
        width="1536"
        height="1024"
        alt="Open-pit copper mine with benches and a haul road leading to the pit floor"
        fetchPriority="high"
      />
      <div className="survey" aria-hidden="true" />
      <svg className="north" viewBox="0 0 46 72" aria-hidden="true">
        <text x="23" y="11" textAnchor="middle" fill="currentColor">
          N
        </text>
        <path d="M23 19V66M0 45H46" stroke="currentColor" opacity=".6" />
        <circle cx="23" cy="45" r="16" fill="none" stroke="currentColor" opacity=".65" />
        <path d="M23 18 33 57 23 50 13 57Z" stroke="currentColor" fill="var(--forest)" />
        <path d="M23 18V50L13 57Z" fill="currentColor" />
      </svg>
      {points.map((point) => (
        <div key={point.id} className={`marker ${point.id}`}>
          <Dialog
            className="map-point"
            title={point.name}
            trigger={
              <>
                <span className="pin" />
                <svg viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M0 64L50 1H100"
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="map-label">
                  {point.name}
                  <Plus size={14} />
                </span>
              </>
            }
          >
            <p>{point.text}</p>
          </Dialog>
        </div>
      ))}
      <figcaption>Illustration</figcaption>
    </figure>
  )
}
