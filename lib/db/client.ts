import { Pool } from 'pg'
import type { QueryResult, QueryResultRow } from 'pg'
import type { Vehicle } from '@/types/vehicle'

// Daily rates in Indian rupees.
const SEED_VEHICLES: Vehicle[] = [
  { id: '1', name: 'Porsche 911 Carrera', type: 'Sports car', price: 28000, rating: 4.9, seats: 2, fuel: 'Petrol', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85', accent: 'Midnight blue', available: true, description: 'Iconic sports car with breathtaking performance and timeless design. Perfect for an exhilarating drive.' },
  { id: '2', name: 'Range Rover Sport', type: 'Luxury SUV', price: 22000, rating: 4.8, seats: 5, fuel: 'Hybrid', image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=85', accent: 'Santorini black', available: true, description: 'Luxury SUV combining comfort, capability, and sophisticated style for any terrain.' },
  { id: '3', name: 'Tesla Model 3', type: 'Electric sedan', price: 9500, rating: 4.9, seats: 5, fuel: 'Electric', image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=85', accent: 'Pearl white', available: true, description: 'Sleek electric sedan with cutting-edge technology and impressive range.' },
  { id: '4', name: 'Mercedes-Benz V-Class', type: 'Passenger van', price: 18000, rating: 4.7, seats: 7, fuel: 'Diesel', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85', accent: 'Obsidian black', available: true, description: 'Spacious luxury van perfect for group travel with premium comfort.' },
  { id: '5', name: 'BMW M4', type: 'Sports car', price: 24000, rating: 4.9, seats: 4, fuel: 'Petrol', image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=85', accent: 'Isle of Man green', available: true, description: 'High-performance coupe delivering thrilling driving dynamics.' },
  { id: '6', name: 'Audi Q7', type: 'SUV', price: 19000, rating: 4.8, seats: 7, fuel: 'Diesel', image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=900&q=85', accent: 'Navarra blue', available: true, description: 'Refined full-size SUV with advanced technology and spacious interior.' },
]

const SEED_LOCATIONS = [
  { id: 'mumbai', name: 'Mumbai', region: 'Maharashtra', sortOrder: 1 },
  { id: 'gujarat', name: 'Gujarat', region: 'Ahmedabad & Surat', sortOrder: 2 },
  { id: 'delhi', name: 'Delhi', region: 'Delhi NCR', sortOrder: 3 },
  { id: 'bangalore', name: 'Bangalore', region: 'Karnataka', sortOrder: 4 },
]

// Prices were originally stored in USD. Only migrate rows that still hold the
// exact old seed value so later price changes made by an admin are preserved.
const LEGACY_USD_PRICES: Record<string, number> = {
  '1': 189,
  '2': 142,
  '3': 76,
  '4': 118,
  '5': 165,
  '6': 129,
}

const globalForDb = globalThis as unknown as { __rentalzPool?: Pool }

// Created on first use, not at module load: Next.js imports route modules while
// collecting page data during `next build`, where no database is available.
function getPool(): Pool {
  if (!globalForDb.__rentalzPool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error(
        'DATABASE_URL is not set. Copy .env.example to .env and configure your database credentials.'
      )
    }
    globalForDb.__rentalzPool = new Pool({ connectionString, max: 10 })
  }
  return globalForDb.__rentalzPool
}

async function initSchema() {
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      price INTEGER NOT NULL,
      rating REAL NOT NULL,
      seats INTEGER NOT NULL,
      fuel TEXT NOT NULL,
      image TEXT NOT NULL,
      accent TEXT NOT NULL,
      available BOOLEAN NOT NULL DEFAULT TRUE,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS locations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      region TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      vehicle_id TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      pickup_date TEXT NOT NULL,
      return_date TEXT NOT NULL,
      pickup_location TEXT NOT NULL,
      total_price INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS user_id TEXT;

    DO $$
    BEGIN
      ALTER TABLE bookings
        ADD CONSTRAINT bookings_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END
    $$;

    CREATE INDEX IF NOT EXISTS idx_bookings_vehicle ON bookings(vehicle_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(email);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `)

  const client = await getPool().connect()
  try {
    await client.query('BEGIN')
    for (const vehicle of SEED_VEHICLES) {
      await client.query(
        `INSERT INTO vehicles
           (id, name, type, price, rating, seats, fuel, image, accent, available, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        [
          vehicle.id,
          vehicle.name,
          vehicle.type,
          vehicle.price,
          vehicle.rating,
          vehicle.seats,
          vehicle.fuel,
          vehicle.image,
          vehicle.accent,
          vehicle.available,
          vehicle.description ?? null,
        ]
      )

      const legacyPrice = LEGACY_USD_PRICES[vehicle.id]
      if (legacyPrice !== undefined) {
        await client.query(
          'UPDATE vehicles SET price = $1 WHERE id = $2 AND price = $3',
          [vehicle.price, vehicle.id, legacyPrice]
        )
      }
    }

    for (const location of SEED_LOCATIONS) {
      await client.query(
        `INSERT INTO locations (id, name, region, sort_order)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE
           SET name = EXCLUDED.name,
               region = EXCLUDED.region,
               sort_order = EXCLUDED.sort_order`,
        [location.id, location.name, location.region, location.sortOrder]
      )
    }

    // Recalculate totals for bookings created against the old USD rates.
    await client.query(`
      UPDATE bookings b
         SET total_price =
           GREATEST(1, b.return_date::date - b.pickup_date::date) * v.price
        FROM vehicles v
       WHERE v.id = b.vehicle_id
         AND b.pickup_date ~ '^\\d{4}-\\d{2}-\\d{2}$'
         AND b.return_date ~ '^\\d{4}-\\d{2}-\\d{2}$'
         AND b.total_price =
           GREATEST(1, b.return_date::date - b.pickup_date::date) *
           (CASE v.id
              WHEN '1' THEN 189
              WHEN '2' THEN 142
              WHEN '3' THEN 76
              WHEN '4' THEN 118
              WHEN '5' THEN 165
              WHEN '6' THEN 129
            END)
    `)

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

let readyPromise: Promise<void> | null = null

function ready() {
  if (!readyPromise) {
    readyPromise = initSchema().catch((error) => {
      readyPromise = null
      throw error
    })
  }
  return readyPromise
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = []
): Promise<QueryResult<T>> {
  await ready()
  return getPool().query<T>(text, values)
}
