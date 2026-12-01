import 'dotenv/config'
import { loadConfig } from './config.js'
import { openDb } from './db.js'
import { createApp } from './app.js'

const config = loadConfig()
const db = openDb(config.dbPath)
const hasAdmin = db.prepare("SELECT 1 FROM users WHERE role = 'admin' AND active = 1").get()
if (!hasAdmin) console.warn('No admin account yet. Run: npm run create-admin')

createApp(config, db).listen(config.port, () => console.log(`API running on port ${config.port}`))
