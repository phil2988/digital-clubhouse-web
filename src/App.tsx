import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, type Booking, type GolfSimulator, type User } from './api/client'
import { AuthForm } from './components/AuthForm'
import { BookingCalendar } from './components/BookingCalendar'
import { BookingForm } from './components/BookingForm'
import { HomePage } from './components/HomePage'
import { ProfileView } from './components/ProfileView'
import { TabBar, type Tab } from './components/TabBar'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [simulators, setSimulators] = useState<GolfSimulator[]>([])
  // undefined until the API has said who is logged in, null for a guest
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [myBookings, setMyBookings] = useState<Booking[]>([])
  const [cancelCount, setCancelCount] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleError = useCallback((e: Error) => {
    if (e instanceof ApiError && e.status === 401) {
      setUser(null)
      setTab('profile') // the login form is there
      setError('You have been logged out. Please log in again.')
    } else {
      setError(e.message)
    }
  }, [])

  const loadBookings = useCallback(() => {
    if (!user) return
    api.getMyBookings().then(setMyBookings).catch(handleError)
  }, [user, handleError])

  useEffect(() => {
    api.getGolfSimulators().then(setSimulators).catch((e: Error) => setError(`Cannot reach the API: ${e.message}`))
    api
      .getCurrentUser()
      .then((current) => setUser(current ?? null))
      .catch(() => setUser(null))
  }, [])

  useEffect(loadBookings, [loadBookings])

  function selectTab(selected: Tab) {
    setTab(selected)
    window.scrollTo(0, 0)
    // An administrator may have cancelled one since the list was loaded.
    if (selected === 'profile') loadBookings()
  }

  function handleLoggedIn(loggedIn: User) {
    setError(null)
    setMyBookings([])
    setUser(loggedIn)
  }

  async function handleLogOut() {
    try {
      await api.logout()
      setError(null)
      setUser(null)
      setTab('home')
    } catch (e) {
      handleError(e as Error)
    }
  }

  async function handleCancel(id: string) {
    try {
      await api.cancelBooking(id)
      setCancelCount((n) => n + 1)
      setError(null)
    } catch (e) {
      handleError(e as Error)
    }
    loadBookings()
  }

  return (
    <>
      <header className="hero">
        <h1>The Digital Clubhouse</h1>
        <p>Sports bar and golf simulator lounge · Aarhus</p>
        {user && (
          <div className="account">
            <span>
              {user.name}
              {user.isAdmin && ' (admin)'}
            </span>
            <button onClick={handleLogOut}>Log out</button>
          </div>
        )}
      </header>
      <TabBar active={tab} isAdmin={user?.isAdmin ?? false} onSelect={selectTab} />
      <main className={tab === 'home' ? 'full' : tab === 'allBookings' ? 'wide' : undefined}>
        {error && <p className="error banner">{error}</p>}
        {tab === 'home' && <HomePage simulators={simulators} onBook={() => selectTab('booking')} />}
        {/* Hidden instead of removed, so a half-filled booking survives a visit to another tab, such as to log in. */}
        <div hidden={tab !== 'booking'}>
          <BookingForm simulators={simulators} user={user ?? null} cancelCount={cancelCount} onBooked={loadBookings} />
        </div>
        {tab === 'profile' && user === undefined && <p className="muted">Loading…</p>}
        {tab === 'profile' && user === null && <AuthForm onLoggedIn={handleLoggedIn} />}
        {tab === 'profile' && user && <ProfileView user={user} bookings={myBookings} onCancel={handleCancel} />}
        {tab === 'allBookings' && user?.isAdmin && (
          <BookingCalendar cancelCount={cancelCount} onCancel={handleCancel} onLoggedOut={handleError} />
        )}
      </main>
    </>
  )
}
