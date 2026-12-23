import type { Booking } from '../api/client'
import { formatPlayers, formatSlot } from '../format'

interface Props {
  title: string
  bookings: Booking[]
  onCancel: (id: string) => void
}

export function BookingList({ title, bookings, onCancel }: Props) {
  const upcoming = bookings.filter((b) => !b.hasEnded)
  const past = bookings.filter((b) => b.hasEnded).reverse()

  function renderBooking(b: Booking, canCancel: boolean) {
    return (
      <li key={b.id}>
        <div>
          <strong>{b.golfSimulatorName}</strong> · {formatPlayers(b.players)}
          <div className="muted">{formatSlot(b, b.timeZone)}</div>
        </div>
        {canCancel && (
          <button className="secondary" onClick={() => onCancel(b.id)}>
            Cancel
          </button>
        )}
      </li>
    )
  }

  return (
    <section className="card">
      <h2>{title}</h2>
      <h3>Upcoming</h3>
      {upcoming.length === 0 ? (
        <p className="muted">No upcoming bookings.</p>
      ) : (
        <ul className="bookings">{upcoming.map((b) => renderBooking(b, true))}</ul>
      )}
      {past.length > 0 && (
        <>
          <h3>Past</h3>
          <ul className="bookings">{past.map((b) => renderBooking(b, false))}</ul>
        </>
      )}
    </section>
  )
}
