import { useEffect, useRef, useState } from 'react'
import { api, ApiError, type Booking, type BookingDay, type BookingWeek, type TimeSlot } from '../api/client'
import { formatDay, formatLongDate, formatPlayers, formatSlot, formatTimes, minutesIntoDate } from '../format'

interface Props {
  /** Changes when a booking was cancelled, so the week is loaded again. */
  cancelCount: number
  onCancel: (id: string) => void
  onLoggedOut: (error: ApiError) => void
}

interface Row {
  key: string
  start: number
  end: number
  label: string
}

/** Every booking in the clubhouse, one week at a time. The API only sends these to administrators. */
export function BookingCalendar({ cancelCount, onCancel, onLoggedOut }: Props) {
  // An object, so that asking for the same week again loads it again. No date asks for this week.
  const [request, setRequest] = useState<{ from?: string }>({})
  const [week, setWeek] = useState<BookingWeek | null>(null)
  const [opened, setOpened] = useState<Booking | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let outdated = false
    api
      .getBookingWeek(request.from)
      .then((loaded) => {
        if (outdated) return
        setWeek(loaded)
        setError(null)
      })
      .catch((e: Error) => {
        if (outdated) return
        if (e instanceof ApiError && e.status === 401) onLoggedOut(e)
        else setError(e.message)
      })
    return () => {
      outdated = true
    }
  }, [request, cancelCount, onLoggedOut])

  function handleCancel(id: string) {
    setOpened(null)
    onCancel(id)
  }

  return (
    <section className="card">
      <h2>All bookings</h2>
      {error && (
        <p className="error" role="alert">
          Cannot load bookings: {error}
        </p>
      )}
      {!week && !error && <p className="muted">Loading bookings…</p>}
      {week && (
        <>
          <div className="week-nav">
            <button className="plain" onClick={() => setRequest({ from: week.previousFrom })}>
              Previous week
            </button>
            <strong aria-live="polite">
              {formatLongDate(week.days[0].date)} to {formatLongDate(week.days[week.days.length - 1].date)}
            </strong>
            <button className="plain" onClick={() => setRequest({ from: week.nextFrom })}>
              Next week
            </button>
          </div>
          <p className="this-week">
            <button className="plain" onClick={() => setRequest({})}>
              Go to this week
            </button>
          </p>
          <WeekTable week={week} onOpen={setOpened} />
        </>
      )}
      {opened && <BookingDialog booking={opened} onCancel={handleCancel} onClose={() => setOpened(null)} />}
    </section>
  )
}

function WeekTable({ week, onOpen }: { week: BookingWeek; onOpen: (booking: Booking) => void }) {
  const { days, timeZone, today } = week

  return (
    <div className="calendar">
      <table>
        <thead>
          <tr>
            <th scope="col">Time</th>
            {days.map((d) => {
              const label = formatDay(d.date)
              return (
                <th key={d.date} scope="col" aria-current={d.date === today ? 'date' : undefined}>
                  {label.weekday}
                  <small>{label.date}</small>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {getRows(days, timeZone).map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              {days.map((d) => (
                <td key={d.date}>
                  {getBookings(d, row, timeZone).map((b) => (
                    <button
                      key={b.id}
                      className={b.hasEnded ? 'booking ended' : 'booking'}
                      aria-haspopup="dialog"
                      onClick={() => onOpen(b)}
                    >
                      <strong>{b.customerName}</strong>
                      <span>{formatPlayers(b.players)}</span>
                      <span>{b.golfSimulatorName}</span>
                      {formatTimes(b, timeZone) !== row.label && <span>{formatTimes(b, timeZone)}</span>}
                    </button>
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface DialogProps {
  booking: Booking
  onCancel: (id: string) => void
  onClose: () => void
}

function BookingDialog({ booking, onCancel, onClose }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="card" aria-labelledby="booking-title" onClose={onClose}>
      <h2 id="booking-title">{booking.golfSimulatorName}</h2>
      <dl className="details">
        <dt>Time</dt>
        <dd>{formatSlot(booking, booking.timeZone)}</dd>
        <dt>Name</dt>
        <dd>
          {booking.customerName}
          {booking.isGuest && ' (booked without login)'}
        </dd>
        <dt>Email</dt>
        <dd>{booking.customerEmail}</dd>
        <dt>Players</dt>
        <dd>{booking.players}</dd>
      </dl>
      <div className="dialog-actions">
        <button onClick={() => dialog.current?.close()}>Close</button>
        {!booking.hasEnded && (
          <button className="secondary" onClick={() => onCancel(booking.id)}>
            Cancel booking
          </button>
        )}
      </div>
    </dialog>
  )
}

function toRow(date: string, slot: TimeSlot, timeZone: string): Row {
  const start = minutesIntoDate(date, slot.startUtc, timeZone)
  const end = minutesIntoDate(date, slot.endUtc, timeZone)
  return { key: `${start}-${end}`, start, end, label: formatTimes(slot, timeZone) }
}

function overlaps(a: TimeSlot, b: TimeSlot): boolean {
  return Date.parse(a.startUtc) < Date.parse(b.endUtc) && Date.parse(b.startUtc) < Date.parse(a.endUtc)
}

function isOutsideHours(booking: Booking, day: BookingDay): boolean {
  return !day.slots.some((s) => overlaps(s, booking))
}

/** One row for each slot, and one for each booking outside the opening hours. */
function getRows(days: BookingDay[], timeZone: string): Row[] {
  const rows = new Map<string, Row>()
  for (const day of days) {
    for (const slot of [...day.slots, ...day.bookings.filter((b) => isOutsideHours(b, day))]) {
      const row = toRow(day.date, slot, timeZone)
      rows.set(row.key, row)
    }
  }
  return [...rows.values()].sort((a, b) => a.start - b.start || a.end - b.end)
}

/** The bookings that take up a row's slot on one day. A booking that is longer than a slot is in several rows. */
function getBookings(day: BookingDay, row: Row, timeZone: string): Booking[] {
  const slots = day.slots.filter((s) => toRow(day.date, s, timeZone).key === row.key)
  return day.bookings
    .filter((b) =>
      isOutsideHours(b, day)
        ? toRow(day.date, b, timeZone).key === row.key
        : slots.some((s) => overlaps(s, b)),
    )
    .sort((a, b) => a.golfSimulatorName.localeCompare(b.golfSimulatorName))
}
