import type { Booking, Vehicle } from '@/types/vehicle'
import type { Location } from '@/types/location'
import type { AuthUser } from '@/types/user'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...init,
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(body?.error ?? `Request failed (${res.status})`)
  }
  return body as T
}

const jsonInit = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

export async function fetchVehicles(): Promise<Vehicle[]> {
  const { vehicles } = await request<{ vehicles: Vehicle[] }>('/api/vehicles', {
    cache: 'no-store',
  })
  return vehicles
}

export async function fetchVehicle(id: string): Promise<Vehicle | null> {
  const res = await fetch(`/api/vehicles/${id}`, {
    credentials: 'same-origin',
    cache: 'no-store',
  })
  if (res.status === 404) return null
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(body?.error ?? `Request failed (${res.status})`)
  }
  return (body as { vehicle: Vehicle }).vehicle
}

export async function fetchLocations(): Promise<Location[]> {
  const { locations } = await request<{ locations: Location[] }>('/api/locations', {
    cache: 'no-store',
  })
  return locations
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const { user } = await request<{ user: AuthUser | null }>('/api/auth/me', {
    cache: 'no-store',
  })
  return user
}

export async function signup(input: {
  firstName: string
  lastName: string
  email: string
  password: string
}): Promise<AuthUser> {
  const { user } = await request<{ user: AuthUser }>(
    '/api/auth/signup',
    jsonInit('POST', input)
  )
  return user
}

export async function login(input: {
  email: string
  password: string
}): Promise<AuthUser> {
  const { user } = await request<{ user: AuthUser }>('/api/auth/login', jsonInit('POST', input))
  return user
}

export async function logout(): Promise<void> {
  await request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' })
}

export async function fetchBookings(): Promise<Booking[]> {
  const { bookings } = await request<{ bookings: Booking[] }>('/api/bookings', {
    cache: 'no-store',
  })
  return bookings
}

export async function createBooking(
  booking: Omit<Booking, 'id' | 'status' | 'userId' | 'createdAt' | 'vehicle'>
): Promise<Booking> {
  const { booking: created } = await request<{ booking: Booking }>(
    '/api/bookings',
    jsonInit('POST', booking)
  )
  return created
}

export async function cancelBooking(id: string): Promise<Booking> {
  const { booking } = await request<{ booking: Booking }>(
    `/api/bookings/${id}`,
    jsonInit('PUT', { status: 'cancelled' })
  )
  return booking
}

export async function sendContactMessage(input: {
  firstName: string
  lastName: string
  email: string
  subject: string
  message: string
}): Promise<void> {
  await request<{ message: unknown }>('/api/messages', jsonInit('POST', input))
}
