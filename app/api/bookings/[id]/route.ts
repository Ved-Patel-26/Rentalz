import { NextResponse } from 'next/server'
import { getBookingById, updateBookingStatus, deleteBooking } from '@/lib/db/bookings'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

async function findOwnedBooking(id: string) {
  const user = await getCurrentUser()
  if (!user) return { error: 'You must be logged in', status: 401 as const }

  const booking = await getBookingById(id)
  if (!booking || booking.userId !== user.id) {
    return { error: 'Booking not found', status: 404 as const }
  }

  return { booking }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const result = await findOwnedBooking(id)
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ booking: result.booking })
  } catch (error) {
    console.error('Failed to fetch booking:', error)
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const result = await findOwnedBooking(id)
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }

    const body = await request.json().catch(() => null)
    if (body?.status !== 'cancelled') {
      return NextResponse.json(
        { error: 'You can only cancel a booking' },
        { status: 403 }
      )
    }

    const updated = await updateBookingStatus(id, 'cancelled')
    if (!updated) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }
    return NextResponse.json({ booking: updated })
  } catch (error) {
    console.error('Failed to update booking:', error)
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const result = await findOwnedBooking(id)
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }

    const deleted = await deleteBooking(id)
    if (!deleted) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Booking deleted' })
  } catch (error) {
    console.error('Failed to delete booking:', error)
    return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 })
  }
}
