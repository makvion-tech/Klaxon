import crypto from 'node:crypto'
import { HttpError } from './util.js'

const sha = t => crypto.createHash('sha256').update(t).digest('hex')
export const COOKIE = 'sid'

export async function createSession(db, userId, hours) {
  const token = crypto.randomBytes(32).toString('hex')
  await db.run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(hours => $3))', [sha(token), userId, hours])
  return token
}

export const destroySession = (db, token) => db.run('DELETE FROM sessions WHERE token_hash = $1', [sha(token)])
export const destroyUserSessions = (db, userId, exceptToken) =>
  db.run('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [userId, exceptToken ? sha(exceptToken) : ''])

export const cookieOptions = (config, maxAge) => ({
  httpOnly: true,
  secure: config.production,
  sameSite: 'strict',
  path: '/',
  maxAge,
})

// Reads the session cookie and attaches req.user when it is valid.
export const loadUser = db => async (req, _res, next) => {
  try {
    const token = req.cookies?.[COOKIE]
    if (token && typeof token === 'string') {
      const row = await db.get(`
        SELECT u.id, u.name, u.email, u.role, u.must_change
        FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = $1 AND s.expires_at > now() AND u.active`, [sha(token)])
      if (row) { req.user = row; req.sessionToken = token }
    }
    next()
  } catch (e) { next(e) }
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in to continue.'))
  next()
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) return next(new HttpError(403, 'Your role does not have access to this.'))
  next()
}

export function blockUntilPasswordChanged(req, _res, next) {
  if (req.user?.must_change) return next(new HttpError(403, 'You must set a new password first.', 'PASSWORD_CHANGE_REQUIRED'))
  next()
}

// Browsers can't add custom headers on cross-site form posts, so requiring one
// stops cross-site request forgery on top of the SameSite cookie.
export function requireAjaxHeader(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  if (req.get('x-requested-with') !== 'XMLHttpRequest') return next(new HttpError(403, 'Request blocked.'))
  next()
}

export const userDto = u => ({
  id: u.id, name: u.name, email: u.email, role: u.role,
  active: !!u.active, mustChangePassword: !!u.must_change,
  lastLoginAt: u.last_login_at ?? null, createdAt: u.created_at ?? null,
})
