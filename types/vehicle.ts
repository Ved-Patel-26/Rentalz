export interface Vehicle {
  id: string
  name: string
  type: string
  price: number
  rating: number
  seats: number
  fuel: string
  image: string
  accent: string
  available: boolean
  description?: string
}

export interface BookingVehicle {
  name: string
  type: string
  image: string
}

export interface Booking {
  id: string
  vehicleId: string
  userId?: string
  customerName: string
  email: string
  phone: string
  pickupDate: string
  returnDate: string
  pickupLocation: string
  totalPrice: number
  status: 'pending' | 'confirmed' | 'cancelled'
  createdAt?: string
  vehicle?: BookingVehicle
}
