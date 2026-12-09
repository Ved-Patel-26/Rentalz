import { query } from './client'
import type { AuthUser, UserRecord } from '@/types/user'

interface UserRow {
  id: string
  first_name: string
  last_name: string
  email: string
  password_hash: string
}

export const toAuthUser = (row: UserRow): AuthUser => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
})

const toUserRecord = (row: UserRow): UserRecord => ({
  ...toAuthUser(row),
  passwordHash: row.password_hash,
})

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export async function createUser(input: {
  id: string
  firstName: string
  lastName: string
  email: string
  passwordHash: string
}): Promise<AuthUser> {
  const { rows } = await query<UserRow>(
    `INSERT INTO users (id, first_name, last_name, email, password_hash)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [input.id, input.firstName, input.lastName, normalizeEmail(input.email), input.passwordHash]
  )
  return toAuthUser(rows[0])
}

export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  const { rows } = await query<UserRow>('SELECT * FROM users WHERE email = $1', [
    normalizeEmail(email),
  ])
  return rows[0] ? toUserRecord(rows[0]) : null
}

export async function getUserById(id: string): Promise<AuthUser | null> {
  const { rows } = await query<UserRow>('SELECT * FROM users WHERE id = $1', [id])
  return rows[0] ? toAuthUser(rows[0]) : null
}
