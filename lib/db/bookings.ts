import { query } from './client'
import { Booking } from '@/types/vehicle'

interface BookingRow {
  id: string
  user_id: string | null
  vehicle_id: string
  customer_name: string
  email: string
  phone: string
  pickup_date: string
  return_date: string
  pickup_location: string
  total_price: number
  status: Booking['status']
  created_at: string
}

interface BookingWithVehicleRow extends BookingRow {
  vehicle_name: string
  vehicle_type: string
  vehicle_image: string
}

const toBooking = (row: BookingRow): Booking => ({
  id: row.id,
  vehicleId: row.vehicle_id,
  userId: row.user_id ?? undefined,
  customerName: row.customer_name,
  email: row.email,
  phone: row.phone,
  pickupDate: row.pickup_date,
  returnDate: row.return_date,
  pickupLocation: row.pickup_location,
  totalPrice: row.total_price,
  status: row.status,
  createdAt: row.created_at,
})

const toBookingWithVehicle = (row: BookingWithVehicleRow): Booking => ({
  ...toBooking(row),
  vehicle: {
    name: row.vehicle_name,
    type: row.vehicle_type,
    image: row.vehicle_image,
  },
})

export const getAllBookings = async (): Promise<Booking[]> => {
  const { rows } = await query<BookingRow>(
    'SELECT * FROM bookings ORDER BY created_at DESC'
  )
  return rows.map(toBooking)
}

export const getBookingsByUser = async (userId: string): Promise<Booking[]> => {
  const { rows } = await query<BookingWithVehicleRow>(
    `SELECT b.*, v.name AS vehicle_name, v.type AS vehicle_type, v.image AS vehicle_image
       FROM bookings b
       JOIN vehicles v ON v.id = b.vehicle_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC`,
    [userId]
  )
  return rows.map(toBookingWithVehicle)
}

export const getBookingById = async (id: string): Promise<Booking | undefined> => {
  const { rows } = await query<BookingRow>('SELECT * FROM bookings WHERE id = $1', [id])
  return rows[0] ? toBooking(rows[0]) : undefined
}

export const getBookingsByVehicle = async (vehicleId: string): Promise<Booking[]> => {
  const { rows } = await query<BookingRow>(
    'SELECT * FROM bookings WHERE vehicle_id = $1 ORDER BY created_at DESC',
    [vehicleId]
  )
  return rows.map(toBooking)
}

export const getBookingsByEmail = async (email: string): Promise<Booking[]> => {
  const { rows } = await query<BookingRow>(
    'SELECT * FROM bookings WHERE email = $1 ORDER BY created_at DESC',
    [email]
  )
  return rows.map(toBooking)
}

export const createBooking = async (booking: Booking): Promise<Booking> => {
  const { rows } = await query<BookingRow>(
    `INSERT INTO bookings (
       id, user_id, vehicle_id, customer_name, email, phone,
       pickup_date, return_date, pickup_location, total_price, status
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      booking.id,
      booking.userId ?? null,
      booking.vehicleId,
      booking.customerName,
      booking.email,
      booking.phone,
      booking.pickupDate,
      booking.returnDate,
      booking.pickupLocation,
      booking.totalPrice,
      booking.status,
    ]
  )
  return toBooking(rows[0])
}

export const updateBookingStatus = async (
  id: string,
  status: Booking['status']
): Promise<Booking | null> => {
  const { rows } = await query<BookingRow>(
    'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  )
  return rows[0] ? toBooking(rows[0]) : null
}

export const deleteBooking = async (id: string): Promise<boolean> => {
  const result = await query('DELETE FROM bookings WHERE id = $1', [id])
  return (result.rowCount ?? 0) > 0
}
