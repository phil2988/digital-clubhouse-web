import { useCallback, useEffect, useState } from 'react'
import { api, type Bay, type Booking } from './api/client'
import { BookingForm } from './components/BookingForm'
import { BookingList } from './components/BookingList'

export default function App() {
  const [bays, setBays] = useState<Bay[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [error, setError] = useState<string | null>(null)

  const loadBookings = useCallback(() => {
    api.getBookings().then(setBookings).catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    api.getBays().then(setBays).catch((e: Error) => setError(`Cannot reach the API: ${e.message}`))
    loadBookings()
  }, [loadBookings])

  async function handleCancel(id: number) {
    try {
      await api.cancelBooking(id)
      loadBookings()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <>
      <header className="hero">
        <h1>The Digital Clubhouse</h1>
        <p>Sports bar and golf simulator lounge · Aarhus</p>
      </header>
      <main>
        {error && <p className="error banner">{error}</p>}
        <BookingForm bays={bays} onBooked={loadBookings} />
        <BookingList bookings={bookings} onCancel={handleCancel} />
      </main>
    </>
  )
}
