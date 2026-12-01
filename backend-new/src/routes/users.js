import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { destroyUserSessions, userDto } from '../auth.js'
import { HttpError, text, emailOk, checkPassword } from '../util.js'

const ROLES = ['admin', 'editor', 'support']

export default function userRoutes({ db, config }) {
  const r = Router()
  const find = id => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id))
    if (!u) throw new HttpError(404, 'That team member no longer exists.')
    return u
  }
  const otherActiveAdmins = id =>
    db.prepare("SELECT COUNT(*) n FROM users WHERE role = 'admin' AND active = 1 AND id != ?").get(id).n

  r.get('/', (_req, res) => {
    res.json({ users: db.prepare('SELECT * FROM users ORDER BY created_at, id').all().map(userDto) })
  })

  r.post('/', async (req, res) => {
    const name = text(req.body, 'name', 'Name', { max: 100, required: true })
    const email = text(req.body, 'email', 'Email', { max: 254, required: true })
    const role = req.body.role
    if (!emailOk(email)) throw new HttpError(400, 'Enter a valid email address.')
    if (!ROLES.includes(role)) throw new HttpError(400, 'Choose a role.')
    checkPassword(req.body.password)
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new HttpError(409, 'Someone with that email already has an account.')
    const hash = await bcrypt.hash(req.body.password, config.bcryptRounds)
    const info = db.prepare('INSERT INTO users (name, email, password_hash, role, must_change) VALUES (?,?,?,?,1)').run(name, email, hash, role)
    res.status(201).json({ user: userDto(find(info.lastInsertRowid)) })
  })

  r.patch('/:id', (req, res) => {
    const apply = db.transaction(() => {
      const target = find(req.params.id)
      const isSelf = target.id === req.user.id
      const name = req.body.name !== undefined ? text(req.body, 'name', 'Name', { max: 100, required: true }) : target.name
      const role = req.body.role !== undefined ? req.body.role : target.role
      const active = req.body.active !== undefined ? (req.body.active ? 1 : 0) : target.active
      if (!ROLES.includes(role)) throw new HttpError(400, 'Choose a role.')
      const losesAdmin = target.role === 'admin' && target.active && (role !== 'admin' || !active)
      if (isSelf && (role !== target.role || active !== target.active)) {
        throw new HttpError(400, 'You cannot change your own role or deactivate yourself. Ask another admin to do it.')
      }
      if (losesAdmin && otherActiveAdmins(target.id) === 0) {
        throw new HttpError(409, 'There must always be at least one active admin.')
      }
      db.prepare('UPDATE users SET name = ?, role = ?, active = ? WHERE id = ?').run(name, role, active, target.id)
      if (!active) destroyUserSessions(db, target.id)
      return find(target.id)
    })
    res.json({ user: userDto(apply()) })
  })

  r.post('/:id/reset-password', async (req, res) => {
    const target = find(req.params.id)
    if (target.id === req.user.id) throw new HttpError(400, 'Use "Change password" for your own account.')
    checkPassword(req.body.password)
    const hash = await bcrypt.hash(req.body.password, config.bcryptRounds)
    db.prepare('UPDATE users SET password_hash = ?, must_change = 1 WHERE id = ?').run(hash, target.id)
    destroyUserSessions(db, target.id)
    res.json({ ok: true })
  })

  r.delete('/:id', (req, res) => {
    db.transaction(() => {
      const target = find(req.params.id)
      if (target.id === req.user.id) throw new HttpError(400, 'You cannot remove your own account.')
      if (target.role === 'admin' && target.active && otherActiveAdmins(target.id) === 0) {
        throw new HttpError(409, 'There must always be at least one active admin.')
      }
      db.prepare('DELETE FROM users WHERE id = ?').run(target.id) // sessions cascade
    })()
    res.json({ ok: true })
  })

  return r
}
