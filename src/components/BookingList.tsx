import type { Booking } from '../api/client'

interface Props {
  bookings: Booking[]
  onCancel: (id: number) => void
}

const fmt = new Intl.DateTimeFormat('da-DK', { dateStyle: 'medium', timeStyle: 'short' })
const timeFmt = new Intl.DateTimeFormat('da-DK', { timeStyle: 'short' })

export function BookingList({ bookings, onCancel }: Props) {
  return (
    <section className="card">
      <h2>Upcoming bookings</h2>
      {bookings.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <ul className="bookings">
          {bookings.map((b) => (
            <li key={b.id}>
              <div>
                <strong>{b.bayName}</strong> · {b.customerName} · {b.players} players
                <div className="muted">
                  {fmt.format(new Date(b.startUtc))} to {timeFmt.format(new Date(b.endUtc))}
                </div>
              </div>
              <button className="secondary" onClick={() => onCancel(b.id)}>
                Cancel
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
