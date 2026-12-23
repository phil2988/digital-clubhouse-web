const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5041'

export interface GolfSimulator {
  id: string
  name: string
  maxPlayers: number
  hourlyPrice: number
}

export interface TimeSlot {
  startUtc: string
  endUtc: string
}

export interface TimeSlotWeek {
  timeZone: string
  /** Dates to ask for to get the week before and after, or null if there is nothing to book there. */
  previousFrom: string | null
  nextFrom: string | null
  days: { date: string; freeSlots: TimeSlot[] }[]
}

export interface Booking extends TimeSlot {
  id: string
  golfSimulatorId: string
  golfSimulatorName: string
  customerName: string
  customerEmail: string
  players: number
  /** True if the booking was made without logging in. */
  isGuest: boolean
  hasEnded: boolean
  timeZone: string
}

export interface BookingDay {
  date: string
  /** Every slot of the day's opening hours, free or not. */
  slots: TimeSlot[]
  /** These may not match a slot, if they were made under other opening hours. */
  bookings: Booking[]
}

export interface BookingWeek {
  timeZone: string
  today: string
  previousFrom: string
  nextFrom: string
  /** Monday to Sunday. */
  days: BookingDay[]
}

export interface User {
  id: string
  name: string
  email: string
  isAdmin: boolean
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  name: string
}

export interface CreateBookingRequest extends TimeSlot {
  golfSimulatorId: string
  customerName: string
  customerEmail: string
  players: number
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // send the login cookie
    ...init,
  })
  if (res.status === 429) throw new ApiError(429, 'Too many attempts. Wait a minute and try again.')
  if (!res.ok) {
    const text = await res.text()
    let message = text
    try {
      const body = JSON.parse(text)
      message = body.title ?? text
      if (body.errors) message += ': ' + Object.values(body.errors).flat().join(' ')
    } catch {
      // plain-text error body
    }
    throw new ApiError(res.status, message || `Request failed (${res.status})`)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  getGolfSimulators: () => request<GolfSimulator[]>('/api/golfsimulators'),
  /** Free slots for seven days starting at a date, or today if there is none. */
  getFreeTimeSlots: (golfSimulatorId: string, from?: string) =>
    request<TimeSlotWeek>(`/api/timeslots?${new URLSearchParams({ golfSimulatorId, ...(from && { from }) })}`),
  getMyBookings: () => request<Booking[]>('/api/bookings/mine'),
  /** All bookings in the week a date is in, or this week if there is none. Administrators only. */
  getBookingWeek: (from?: string) =>
    request<BookingWeek>(`/api/bookings/week?${new URLSearchParams(from ? { from } : {})}`),
  createBooking: (body: CreateBookingRequest) =>
    request<Booking>('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  cancelBooking: (id: string) => request<void>(`/api/bookings/${id}`, { method: 'DELETE' }),
  /** The logged-in user, or undefined for a guest. */
  getCurrentUser: () => request<User | undefined>('/api/auth/me'),
  login: (body: LoginRequest) => request<User>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: RegisterRequest) =>
    request<User>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }),
}
