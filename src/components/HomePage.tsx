import { useEffect, useRef, useState } from 'react'
import type { GolfSimulator } from '../api/client'
import { ClubhouseScene, Pint, SnackBowl } from './ClubhouseScene'
import { PIN, TEE } from './course'
import './HomePage.css'

const FLIGHT_MS = 1500

interface Props {
  simulators: GolfSimulator[]
  onBook: () => void
}

/** The page people land on. It shows what the clubhouse is like and leads to booking. */
export function HomePage({ simulators, onBook }: Props) {
  const ball = useRef<SVGGElement>(null)
  const frame = useRef(0)
  const [flying, setFlying] = useState(false)
  const [distance, setDistance] = useState<number | null>(null)
  const [best, setBest] = useState<number | null>(null)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function takeShot() {
    // The ball lands where the distance on the screen says: a random spot around the pin.
    const metres = Math.round((0.3 + Math.random() * 8.2) * 10) / 10
    const angle = Math.random() * 2 * Math.PI
    const end = { x: PIN.x + Math.cos(angle) * metres * 14, y: PIN.y + Math.sin(angle) * metres * 3 }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    setFlying(true)

    function step(now: number) {
      const t = calm ? 1 : Math.min(Math.max((now - start) / FLIGHT_MS, 0), 1)
      const x = TEE.x + (end.x - TEE.x) * t
      const y = TEE.y + (end.y - TEE.y) * t - 820 * t * (1 - t) ** 2
      ball.current?.setAttribute('transform', `translate(${x} ${y}) scale(${1 - 0.5 * t})`)
      if (t < 1) {
        frame.current = requestAnimationFrame(step)
        return
      }
      setFlying(false)
      setDistance(metres)
      setBest((b) => (b === null ? metres : Math.min(b, metres)))
    }
    frame.current = requestAnimationFrame(step)
  }

  return (
    <div className="home">
      <section className="welcome">
        <div className="welcome-text">
          <h2>Good golf, cold beer, no rain</h2>
          <p>
            A clubhouse for everyone in Aarhus. Play famous courses on a golf simulator, share some snacks and catch the
            match at the bar.
          </p>
          <div className="actions">
            <button className="brass" onClick={onBook}>
              Book a golf simulator
            </button>
            <button className="outline" onClick={takeShot} disabled={flying}>
              {distance === null ? 'Take a shot' : 'Take another shot'}
            </button>
          </div>
          <p className="shot" role="status">
            {!flying && distance !== null && best !== null
              ? `${distance.toFixed(1)} m from the pin. Your best is ${best.toFixed(1)} m.`
              : ''}
          </p>
        </div>
        <ClubhouseScene
          ballRef={ball}
          readout={flying ? 'In the air' : distance === null ? 'Your shot' : `${distance.toFixed(1)} m`}
        />
      </section>

      <section className="inside">
        <h2>What’s in the clubhouse</h2>
        <div className="rooms">
          <article>
            <svg className="play" viewBox="0 0 360 220" aria-hidden="true">
              <path d="M0 150 Q120 108 220 132 T360 120 V220 H0 Z" fill="#4c8d45" />
              <ellipse cx="215" cy="176" rx="125" ry="26" fill="#b7d977" />
              <path d="M40 206 Q90 10 238 168" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />
              <path d="M262 174 V56" stroke="#fffdf4" strokeWidth="5" />
              <path d="M264 56 Q292 46 322 68 Q292 78 264 94 Z" fill="#d23b2a" />
              <circle cx="238" cy="170" r="9" fill="#fff" />
            </svg>
            <h3>Play</h3>
            <p>
              Closest to the pin with friends, or a full round on a famous course. The simulator tracks every shot, so
              serious players get real numbers.
            </p>
          </article>
          <article>
            <svg className="bar" viewBox="0 0 360 220" aria-hidden="true">
              <rect y="178" width="360" height="42" fill="#8a4f26" />
              <path d="M0 179 H360" stroke="#dca066" strokeWidth="4" />
              <Pint x={76} y={196} scale={1.3} />
              <Pint x={150} y={198} scale={1.3} dark />
              <SnackBowl x={262} y={198} scale={1.1} />
            </svg>
            <h3>Eat and drink</h3>
            <p>Beer and snacks within reach of the tee. Come for a round of golf, a round of drinks, or both.</p>
          </article>
          <article>
            <svg className="match" viewBox="0 0 360 220" aria-hidden="true">
              <rect x="42" y="26" width="276" height="162" rx="8" fill="#0d1210" />
              <rect x="52" y="36" width="256" height="142" fill="#3f9150" />
              <path d="M52 36 H103 V178 H52 Z M154 36 H206 V178 H154 Z M257 36 H308 V178 H257 Z" fill="#378246" />
              <g fill="none" stroke="#f4fbf2" strokeWidth="3">
                <path d="M180 36 V178 M52 68 H88 V146 H52 M308 68 H272 V146 H308" />
                <circle cx="180" cy="107" r="26" />
              </g>
              <circle cx="222" cy="88" r="6" fill="#fff" />
              <path d="M150 188 H210 L218 202 H142 Z" fill="#0d1210" />
            </svg>
            <h3>Watch</h3>
            <p>Live sports on the screens, with the noise and good company of a proper sports bar.</p>
          </article>
        </div>
      </section>

      <section className="occasions">
        <div>
          <h2>Never held a club? Come anyway.</h2>
          <p>
            It is a bar first. The games are easy to join, nobody minds a bad swing, and your next shot is never far from
            your glass.
          </p>
        </div>
        <ul>
          <li>After-work drinks</li>
          <li>Birthdays</li>
          <li>Date nights</li>
          <li>League nights</li>
          <li>Company events</li>
        </ul>
      </section>

      <section className="simulators">
        <h2>Pick your golf simulator</h2>
        {simulators.length > 0 && (
          <ul>
            {simulators.map((s) => (
              <li key={s.id}>
                <strong>{s.name}</strong>
                <span>Up to {s.maxPlayers} players</span>
                <span>{s.hourlyPrice} kr/hour</span>
              </li>
            ))}
          </ul>
        )}
        <p>You don’t need an account to book.</p>
        <button className="brass" onClick={onBook}>
          See free times
        </button>
      </section>
    </div>
  )
}
