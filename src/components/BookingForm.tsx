import { useState, type FormEvent } from 'react'
import { api, type Bay, type Booking } from '../api/client'

interface Props {
  bays: Bay[]
  onBooked: (booking: Booking) => void
}

export function BookingForm({ bays, onBooked }: Props) {
  const [bayId, setBayId] = useState<number | ''>('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [players, setPlayers] = useState(2)
  const [start, setStart] = useState('')
  const [duration, setDuration] = useState(60)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const selectedBay = bays.find((b) => b.id === bayId)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (bayId === '' || !start) return
    setError(null)
    setSubmitting(true)
    try {
      const booking = await api.createBooking({
        simulatorBayId: bayId,
        customerName: name,
        customerEmail: email,
        players,
        startUtc: new Date(start).toISOString(),
        durationMinutes: duration,
      })
      onBooked(booking)
      setName('')
      setEmail('')
      setStart('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Book a bay</h2>
      <label>
        Bay
        <select value={bayId} onChange={(e) => setBayId(Number(e.target.value))} required>
          <option value="" disabled>
            Choose a bay
          </option>
          {bays.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} (max {b.maxPlayers}, {b.hourlyPrice} kr/hour)
            </option>
          ))}
        </select>
      </label>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <div className="row">
        <label>
          Players
          <input
            type="number"
            min={1}
            max={selectedBay?.maxPlayers ?? 8}
            value={players}
            onChange={(e) => setPlayers(Number(e.target.value))}
          />
        </label>
        <label>
          Duration
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value={60}>1 hour</option>
            <option value={90}>1.5 hours</option>
            <option value={120}>2 hours</option>
            <option value={180}>3 hours</option>
          </select>
        </label>
      </div>
      <label>
        Start
        <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Booking…' : 'Book now'}
      </button>
    </form>
  )
}
