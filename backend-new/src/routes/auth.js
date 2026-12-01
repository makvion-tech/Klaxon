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

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    // Always run a hash comparison so response time doesn't reveal whether the email exists.
    const ok = await bcrypt.compare(password, user ? user.password_hash : dummyHash)
    if (!user || !ok || !user.active) throw fail()

    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now())
    const token = createSession(db, user.id, config.sessionHours)
    db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id)
    res.cookie(COOKIE, token, cookieOptions(config, config.sessionHours * 3600_000))
    res.json({ user: userDto(db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)) })
  })

  r.post('/logout', (req, res) => {
    if (req.sessionToken) destroySession(db, req.sessionToken)
    res.clearCookie(COOKIE, cookieOptions(config, undefined))
    res.json({ ok: true })
  })

  r.get('/me', requireAuth, (req, res) => {
    res.json({ user: userDto(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) })
  })

  r.post('/change-password', requireAuth, async (req, res) => {
    const { currentPassword, newPassword } = req.body || {}
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
    if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, row.password_hash))) {
      throw new HttpError(400, 'Your current password is incorrect.')
    }
    checkPassword(newPassword)
    if (newPassword === currentPassword) throw new HttpError(400, 'Choose a password you have not used just now.')
    const hash = await bcrypt.hash(newPassword, config.bcryptRounds)
    db.prepare('UPDATE users SET password_hash = ?, must_change = 0 WHERE id = ?').run(hash, req.user.id)
    destroyUserSessions(db, req.user.id, req.sessionToken) // sign out other devices
    res.json({ user: userDto(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) })
  })

  return r
}
