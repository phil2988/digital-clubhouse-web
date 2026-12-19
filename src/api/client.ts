const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5041'

export interface Bay {
  id: number
  name: string
  maxPlayers: number
  hourlyPrice: number
}

export interface Booking {
  id: number
  simulatorBayId: number
  bayName: string
  customerName: string
  players: number
  startUtc: string
  endUtc: string
}

export interface CreateBookingRequest {
  simulatorBayId: number
  customerName: string
  customerEmail: string
  players: number
  startUtc: string
  durationMinutes: number
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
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
    throw new Error(message || `Request failed (${res.status})`)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  getBays: () => request<Bay[]>('/api/bays'),
  getBookings: () => request<Booking[]>('/api/bookings'),
  createBooking: (body: CreateBookingRequest) =>
    request<Booking>('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  cancelBooking: (id: number) => request<void>(`/api/bookings/${id}`, { method: 'DELETE' }),
}
