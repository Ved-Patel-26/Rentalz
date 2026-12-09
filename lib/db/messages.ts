import { query } from './client'

export interface ContactMessageInput {
  id: string
  firstName: string
  lastName: string
  email: string
  subject: string
  message: string
}

export interface ContactMessage extends ContactMessageInput {
  createdAt: string
}

interface ContactMessageRow {
  id: string
  first_name: string
  last_name: string
  email: string
  subject: string
  message: string
  created_at: string
}

const toContactMessage = (row: ContactMessageRow): ContactMessage => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  subject: row.subject,
  message: row.message,
  createdAt: row.created_at,
})

export const createContactMessage = async (
  input: ContactMessageInput
): Promise<ContactMessage> => {
  const { rows } = await query<ContactMessageRow>(
    `INSERT INTO messages (id, first_name, last_name, email, subject, message)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.id,
      input.firstName,
      input.lastName,
      input.email,
      input.subject,
      input.message,
    ]
  )
  return toContactMessage(rows[0])
}
