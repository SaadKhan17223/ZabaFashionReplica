import { useDB, useAuth } from './store'
import { recoveryEmail, welcomeEmail } from './emails'

// DEMO auth: accounts live in this browser with salted SHA-256 hashes.
// Phase 2 swaps these calls for Supabase Auth (signUp, signInWithPassword, resetPasswordForEmail).
async function hash(pw, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pw}`))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const norm = (e) => e.trim().toLowerCase()
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())
export const strongEnough = (p) => p.length >= 8 && /\d/.test(p) && /[a-zA-Z]/.test(p)

export async function signUp({ name, email, password, phone }) {
  const db = useDB.getState()
  email = norm(email)
  if (!validEmail(email)) throw new Error('Enter a valid email address.')
  if (!strongEnough(password)) throw new Error('Use at least 8 characters with letters and a number.')
  if (db.users.some((u) => u.email === email)) throw new Error('An account with this email already exists.')
  const salt = crypto.getRandomValues(new Uint32Array(2)).join('')
  const user = { name: name.trim(), email, phone: phone || '', salt, hash: await hash(password, salt), createdAt: Date.now(), role: 'customer' }
  db.addUser(user)
  db.sendMail(welcomeEmail(user))
  useAuth.getState().login({ name: user.name, email, phone: user.phone })
  return user
}

const attempts = {}
export async function signIn({ email, password }) {
  email = norm(email)
  const now = Date.now()
  const a = attempts[email] || { n: 0, until: 0 }
  if (a.until > now) throw new Error(`Too many attempts. Try again in ${Math.ceil((a.until - now) / 1000)}s.`)
  const u = useDB.getState().users.find((x) => x.email === email)
  if (!u || (await hash(password, u.salt)) !== u.hash) {
    a.n += 1
    if (a.n >= 5) { a.until = now + 30000; a.n = 0 }
    attempts[email] = a
    throw new Error('Email or password is incorrect.')
  }
  attempts[email] = { n: 0, until: 0 }
  useAuth.getState().login({ name: u.name, email, phone: u.phone })
}

export function requestReset(email) {
  email = norm(email)
  const db = useDB.getState()
  const u = db.users.find((x) => x.email === email)
  // Same response either way so emails can't be probed.
  if (u) {
    const code = String(Math.floor(100000 + Math.random() * 900000))
    db.updateUser(email, { reset: { code, until: Date.now() + 15 * 60000 } })
    db.sendMail(recoveryEmail(u, code))
  }
}

export async function resetPassword({ email, code, password }) {
  email = norm(email)
  const db = useDB.getState()
  const u = db.users.find((x) => x.email === email)
  if (!u?.reset || u.reset.code !== code.trim() || u.reset.until < Date.now()) throw new Error('That code is invalid or has expired.')
  if (!strongEnough(password)) throw new Error('Use at least 8 characters with letters and a number.')
  const salt = crypto.getRandomValues(new Uint32Array(2)).join('')
  db.updateUser(email, { salt, hash: await hash(password, salt), reset: null })
  useAuth.getState().login({ name: u.name, email, phone: u.phone })
}
