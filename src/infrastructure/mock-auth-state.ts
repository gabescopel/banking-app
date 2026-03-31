import type { AuthSession, AuthUser } from '@/domain/auth'
import { DEMO_USER, STORAGE_KEYS } from '@/constants'
import { messages } from '@/messages'

type StoredUser = AuthUser & { password: string }

const usersByEmail = new Map<string, StoredUser>()

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage
}

function saveUsersToStorage(): void {
  if (!canUseStorage()) return
  const allUsers = Array.from(usersByEmail.values())
  window.localStorage.setItem(
    STORAGE_KEYS.mockAuthUsers,
    JSON.stringify(allUsers),
  )
}

function loadUsersFromStorage(): boolean {
  if (!canUseStorage()) return false
  const raw = window.localStorage.getItem(STORAGE_KEYS.mockAuthUsers)
  if (!raw) return false
  try {
    const parsed = JSON.parse(raw) as StoredUser[]
    if (!Array.isArray(parsed)) return false
    usersByEmail.clear()
    for (const user of parsed) {
      if (!user.email || !user.id || !user.password) continue
      usersByEmail.set(normalizeEmail(user.email), user)
    }
    return usersByEmail.size > 0
  } catch {
    return false
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function sessionFromUser(u: StoredUser): AuthSession {
  return {
    token: `mock-${btoa(u.email)}`,
    user: { id: u.id, email: u.email, name: u.name },
  }
}

function seedDemoUser(): void {
  const { email, password, name } = DEMO_USER
  usersByEmail.set(normalizeEmail(email), {
    id: 'seed-ana',
    email,
    name,
    password,
  })
}

if (!loadUsersFromStorage()) {
  seedDemoUser()
  saveUsersToStorage()
}

export function resetMockAuthUsers(): void {
  usersByEmail.clear()
  seedDemoUser()
  saveUsersToStorage()
}

export function registerMockUser(input: {
  email: string
  password: string
  name: string
}):
  | { ok: true; session: AuthSession }
  | { ok: false; error: string } {
  const email = input.email.trim()
  const key = normalizeEmail(email)
  if (usersByEmail.has(key)) {
    return { ok: false, error: messages.mock.auth.emailTaken }
  }
  const id = `u-${Date.now()}`
  const name =
    input.name.trim() ||
    email.split('@')[0] ||
    messages.mock.auth.defaultCustomerName
  usersByEmail.set(key, {
    id,
    email,
    name,
    password: input.password,
  })
  const u = usersByEmail.get(key)!
  saveUsersToStorage()
  return { ok: true, session: sessionFromUser(u) }
}

export function authenticateMockUser(
  email: string,
  password: string,
):
  | { ok: true; session: AuthSession }
  | { ok: false; error: string } {
  const u = usersByEmail.get(normalizeEmail(email))
  if (!u) {
    return { ok: false, error: messages.mock.auth.emailNotFound }
  }
  if (u.password !== password) {
    return { ok: false, error: messages.mock.auth.wrongPassword }
  }
  return { ok: true, session: sessionFromUser(u) }
}
