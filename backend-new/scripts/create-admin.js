// One-time setup: creates an admin account. Run: npm run create-admin
// Works two ways:
//   1) Prompts (the password is visible as you type, which keeps it working in Git Bash)
//   2) Without prompts: ADMIN_NAME="..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run create-admin
import 'dotenv/config'
import readline from 'node:readline'
import bcrypt from 'bcryptjs'
import { loadConfig, dbLocation } from '../src/config.js'
import { openDb } from '../src/db.js'
import { checkPassword, emailOk } from '../src/util.js'

const config = loadConfig()
const db = await openDb(dbLocation(config))

async function main() {
  let { ADMIN_NAME: name, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
  if (!name || !email || !password) {
    // Collect typed lines in a queue so this works in any terminal, including Git Bash
    const rl = readline.createInterface({ input: process.stdin, terminal: false })
    const lines = []
    const waiting = []
    let closed = false
    rl.on('line', l => (waiting.length ? waiting.shift()(l) : lines.push(l)))
    rl.on('close', () => { closed = true; waiting.splice(0).forEach(w => w('')) })
    const ask = q => {
      process.stdout.write(q)
      if (lines.length) return Promise.resolve(lines.shift())
      if (closed) return Promise.resolve('')
      return new Promise(res => waiting.push(res))
    }
    name = name || await ask('Full name: ')
    email = email || await ask('Email: ')
    password = password || await ask('Password (at least 10 characters, letters and numbers; it will be visible): ')
    rl.close()
  }
  name = (name || '').trim(); email = (email || '').trim()
  if (!name) throw new Error('Name is required.')
  if (!emailOk(email)) throw new Error('Enter a valid email address.')
  if (await db.get('SELECT 1 FROM users WHERE lower(email) = lower($1)', [email])) throw new Error('An account with that email already exists.')
  checkPassword(password)
  const hash = await bcrypt.hash(password, config.bcryptRounds)
  await db.run("INSERT INTO users (name, email, password_hash, role, must_change) VALUES ($1,$2,$3,'admin',FALSE)", [name, email, hash])
  console.log(`\nAdmin account created for ${email}. You can now sign in at /admin/login.`)
}

main().catch(e => { console.error(`\n${e.message}`); process.exitCode = 1 }).finally(() => db.close())
