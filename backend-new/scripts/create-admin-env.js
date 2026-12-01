import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { loadConfig } from '../src/config.js'
import { openDb } from '../src/db.js'
import { checkPassword, emailOk } from '../src/util.js'

const config = loadConfig()
const db = openDb(config.dbPath)
const name = (process.env.ADMIN_NAME || '').trim()
const email = (process.env.ADMIN_EMAIL || '').trim()
const password = process.env.ADMIN_PASSWORD || ''

try {
  if (!name) throw new Error('ADMIN_NAME is required.')
  if (!emailOk(email)) throw new Error('Enter a valid ADMIN_EMAIL.')
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new Error('An account with that email already exists.')
  checkPassword(password)
  const hash = await bcrypt.hash(password, config.bcryptRounds)
  db.prepare("INSERT INTO users (name, email, password_hash, role, must_change) VALUES (?,?,?,'admin',0)").run(name, email, hash)
  console.log(`Admin account created for ${email}. Sign in at /admin/login.`)
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
