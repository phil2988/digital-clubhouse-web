import { useState, type FormEvent } from 'react'
import { api, type Booking, type GolfSimulator, type TimeSlot, type User } from '../api/client'
import { formatSlot } from '../format'
import { TimeSlotPicker } from './TimeSlotPicker'

interface Props {
  simulators: GolfSimulator[]
  user: User | null
  /** Changes when a booking was cancelled, so the free times are loaded again. */
  cancelCount: number
  onBooked: (booking: Booking) => void
}

export function BookingForm({ simulators, user, cancelCount, onBooked }: Props) {
  const [simulatorId, setSimulatorId] = useState('')
  // null until the person types something, so the account details are used by default
  const [typedName, setTypedName] = useState<string | null>(null)
  const [typedEmail, setTypedEmail] = useState<string | null>(null)
  const [players, setPlayers] = useState(2)
  const [slot, setSlot] = useState<TimeSlot | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [booked, setBooked] = useState<Booking | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const name = typedName ?? user?.name ?? ''
  const email = typedEmail ?? user?.email ?? ''
  const selectedSimulator = simulators.find((s) => s.id === simulatorId)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!simulatorId || !slot) return
    setError(null)
    setBooked(null)
    setSubmitting(true)
    try {
      const booking = await api.createBooking({
        golfSimulatorId: simulatorId,
        customerName: name,
        customerEmail: email,
        players,
        startUtc: slot.startUtc,
        endUtc: slot.endUtc,
      })
      onBooked(booking)
      setBooked(booking)
      setTypedName(null)
      setTypedEmail(null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
      // The slot is gone now, or someone else took it, so load the free times again.
      setSlot(null)
      setAttempts((n) => n + 1)
    }
  }

  function chooseSimulator(id: string) {
    setSimulatorId(id)
    setSlot(null)
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Book a golf simulator</h2>
      <label>
        Golf simulator
        <select value={simulatorId} onChange={(e) => chooseSimulator(e.target.value)} required>
          <option value="" disabled>
            Choose a golf simulator
          </option>
          {simulators.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} (max {s.maxPlayers}, {s.hourlyPrice} kr/hour)
            </option>
          ))}
        </select>
      </label>
      <label>
        Name
        <input value={name} onChange={(e) => setTypedName(e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setTypedEmail(e.target.value)} required />
      </label>
      <label>
        Players
        <input
          type="number"
          min={1}
          max={selectedSimulator?.maxPlayers ?? 8}
          value={players}
          onChange={(e) => setPlayers(Number(e.target.value))}
        />
      </label>
      {simulatorId ? (
        <TimeSlotPicker
          simulatorId={simulatorId}
          reloadKey={`${attempts}-${cancelCount}`}
          selected={slot}
          onSelect={setSlot}
        />
      ) : (
        <p className="muted">Choose a golf simulator to see free times.</p>
      )}
      {error && <p className="error">{error}</p>}
      {booked && (
        <p className="success" role="status">
          Booked {booked.golfSimulatorName}, {formatSlot(booked, booked.timeZone)}.
        </p>
      )}
      <button type="submit" disabled={submitting || !slot}>
        {submitting ? 'Booking…' : 'Book now'}
      </button>
    </form>
  )
}
