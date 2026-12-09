import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { createBooking, getBookingsByUser } from '@/lib/db/bookings'
import { getVehicleById } from '@/lib/db/vehicles'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const REQUIRED_FIELDS = [
  'vehicleId',
  'customerName',
  'email',
  'phone',
  'pickupDate',
  'returnDate',
  'pickupLocation',
] as const

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in' }, { status: 401 })
    }

    const bookings = await getBookingsByUser(user.id)
    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Failed to fetch bookings:', error)
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in to book' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const missing = REQUIRED_FIELDS.filter((field) => !body[field])
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missing.join(', ')}` },
        { status: 400 }
      )
    }

    const vehicle = await getVehicleById(body.vehicleId)
    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 400 })
    }

    if (!vehicle.available) {
      return NextResponse.json({ error: 'This vehicle is not available' }, { status: 409 })
    }

    const start = new Date(body.pickupDate)
    const end = new Date(body.returnDate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return NextResponse.json({ error: 'Invalid rental dates' }, { status: 400 })
    }

    const days = Math.max(
      1,
      Math.ceil((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
    )

    const booking = {
      id: randomUUID(),
      userId: user.id,
      status: 'pending' as const,
      vehicleId: vehicle.id,
      customerName: body.customerName,
      email: body.email,
      phone: body.phone,
      pickupDate: body.pickupDate,
      returnDate: body.returnDate,
      pickupLocation: body.pickupLocation,
      totalPrice: days * vehicle.price,
    }
    const created = await createBooking(booking)
    return NextResponse.json({ booking: created }, { status: 201 })
  } catch (error) {
    console.error('Failed to create booking:', error)
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }
}
