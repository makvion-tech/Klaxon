import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { COOKIE, createSession, destroySession, destroyUserSessions, cookieOptions, requireAuth, userDto } from '../auth.js'
import { HttpError, checkPassword, emailOk } from '../util.js'

export default function authRoutes({ db, config, loginLimiter }) {
  const r = Router()
  const dummyHash = bcrypt.hashSync('not-a-real-password', config.bcryptRounds)

  r.post('/login', loginLimiter, async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const fail = () => new HttpError(401, 'Email or password is incorrect.')
    if (!emailOk(email) || !password || password.length > 128) throw fail()

    const user = await db.get('SELECT * FROM users WHERE lower(email) = lower($1)', [email])
    // Always run a hash comparison so response time doesn't reveal whether the email exists.
    const ok = await bcrypt.compare(password, user ? user.password_hash : dummyHash)
    if (!user || !ok || !user.active) throw fail()

    await db.run('DELETE FROM sessions WHERE expires_at < now()')
    const token = await createSession(db, user.id, config.sessionHours)
    const fresh = await db.get('UPDATE users SET last_login_at = now() WHERE id = $1 RETURNING *', [user.id])
    res.cookie(COOKIE, token, cookieOptions(config, config.sessionHours * 3600_000))
    res.json({ user: userDto(fresh) })
  })

  r.post('/logout', async (req, res) => {
    if (req.sessionToken) await destroySession(db, req.sessionToken)
    res.clearCookie(COOKIE, cookieOptions(config, undefined))
    res.json({ ok: true })
  })

  r.get('/me', requireAuth, async (req, res) => {
    res.json({ user: userDto(await db.get('SELECT * FROM users WHERE id = $1', [req.user.id])) })
  })

  r.post('/change-password', requireAuth, async (req, res) => {
    const { currentPassword, newPassword } = req.body || {}
    const row = await db.get('SELECT * FROM users WHERE id = $1', [req.user.id])
    if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, row.password_hash))) {
      throw new HttpError(400, 'Your current password is incorrect.')
    }
    checkPassword(newPassword)
    if (newPassword === currentPassword) throw new HttpError(400, 'Choose a password you have not used just now.')
    const hash = await bcrypt.hash(newPassword, config.bcryptRounds)
    const fresh = await db.get('UPDATE users SET password_hash = $1, must_change = FALSE WHERE id = $2 RETURNING *', [hash, req.user.id])
    await destroyUserSessions(db, req.user.id, req.sessionToken) // sign out other devices
    res.json({ user: userDto(fresh) })
  })

  return r
}
