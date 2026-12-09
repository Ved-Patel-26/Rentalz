export interface AuthUser {
  id: string
  firstName: string
  lastName: string
  email: string
}

export interface UserRecord extends AuthUser {
  passwordHash: string
}
