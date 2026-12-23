import type { Booking, User } from '../api/client'
import { BookingList } from './BookingList'

interface Props {
  user: User
  bookings: Booking[]
  onCancel: (id: string) => void
}

/** The logged-in user's details and their own bookings. */
export function ProfileView({ user, bookings, onCancel }: Props) {
  return (
    <>
      <section className="card">
        <h2>Profile</h2>
        <dl className="details">
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </dl>
      </section>
      <BookingList title="My bookings" bookings={bookings} onCancel={onCancel} />
    </>
  )
}
