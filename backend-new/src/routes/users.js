import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { destroyUserSessions, userDto } from '../auth.js'
import { HttpError, text, emailOk, checkPassword, intId } from '../util.js'

const ROLES = ['admin', 'editor', 'support']
const TEAM_LOCK = 7201 // one lock for every team change, so two admins can never undo each other's safety checks

export default function userRoutes({ db, config }) {
  const r = Router()

  const find = async (t, id) => {
    const u = await t.get('SELECT * FROM users WHERE id = $1', [id])
    if (!u) throw new HttpError(404, 'That team member no longer exists.')
    return u
  }
  const otherActiveAdmins = async (t, id) =>
    (await t.get("SELECT COUNT(*)::int AS n FROM users WHERE role = 'admin' AND active AND id <> $1", [id])).n
  const locked = fn => db.tx(async t => { await t.run('SELECT pg_advisory_xact_lock($1)', [TEAM_LOCK]); return fn(t) })

  r.get('/', async (_req, res) => {
    res.json({ users: (await db.all('SELECT * FROM users ORDER BY created_at, id')).map(userDto) })
  })

  r.post('/', async (req, res) => {
    const name = text(req.body, 'name', 'Name', { max: 100, required: true })
    const email = text(req.body, 'email', 'Email', { max: 254, required: true })
    const role = req.body.role
    if (!emailOk(email)) throw new HttpError(400, 'Enter a valid email address.')
    if (!ROLES.includes(role)) throw new HttpError(400, 'Choose a role.')
    checkPassword(req.body.password)
    const hash = await bcrypt.hash(req.body.password, config.bcryptRounds)
    const user = await locked(async t => {
      if (await t.get('SELECT 1 FROM users WHERE lower(email) = lower($1)', [email])) throw new HttpError(409, 'Someone with that email already has an account.')
      return t.get('INSERT INTO users (name, email, password_hash, role, must_change) VALUES ($1,$2,$3,$4,TRUE) RETURNING *', [name, email, hash, role])
    })
    res.status(201).json({ user: userDto(user) })
  })

  r.patch('/:id', async (req, res) => {
    const id = intId(req.params.id)
    const user = await locked(async t => {
      const target = await find(t, id)
      const isSelf = target.id === req.user.id
      const name = req.body.name !== undefined ? text(req.body, 'name', 'Name', { max: 100, required: true }) : target.name
      const role = req.body.role !== undefined ? req.body.role : target.role
      const active = req.body.active !== undefined ? !!req.body.active : target.active
      if (!ROLES.includes(role)) throw new HttpError(400, 'Choose a role.')
      const losesAdmin = target.role === 'admin' && target.active && (role !== 'admin' || !active)
      if (isSelf && (role !== target.role || active !== target.active)) {
        throw new HttpError(400, 'You cannot change your own role or deactivate yourself. Ask another admin to do it.')
      }
      if (losesAdmin && (await otherActiveAdmins(t, target.id)) === 0) {
        throw new HttpError(409, 'There must always be at least one active admin.')
      }
      const updated = await t.get('UPDATE users SET name = $1, role = $2, active = $3 WHERE id = $4 RETURNING *', [name, role, active, target.id])
      if (!active) await destroyUserSessions(t, target.id)
      return updated
    })
    res.json({ user: userDto(user) })
  })

  r.post('/:id/reset-password', async (req, res) => {
    const id = intId(req.params.id)
    const target = await find(db, id)
    if (target.id === req.user.id) throw new HttpError(400, 'Use "Change password" for your own account.')
    checkPassword(req.body.password)
    const hash = await bcrypt.hash(req.body.password, config.bcryptRounds)
    await db.run('UPDATE users SET password_hash = $1, must_change = TRUE WHERE id = $2', [hash, target.id])
    await destroyUserSessions(db, target.id)
    res.json({ ok: true })
  })

  r.delete('/:id', async (req, res) => {
    const id = intId(req.params.id)
    await locked(async t => {
      const target = await find(t, id)
      if (target.id === req.user.id) throw new HttpError(400, 'You cannot remove your own account.')
      if (target.role === 'admin' && target.active && (await otherActiveAdmins(t, target.id)) === 0) {
        throw new HttpError(409, 'There must always be at least one active admin.')
      }
      await t.run('DELETE FROM users WHERE id = $1', [target.id]) // sessions cascade
    })
    res.json({ ok: true })
  })

  return r
}
