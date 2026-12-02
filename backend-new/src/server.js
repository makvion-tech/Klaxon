import 'dotenv/config'
import { loadConfig, dbLocation } from './config.js'
import { openDb } from './db.js'
import { createApp } from './app.js'

const config = loadConfig()
const db = await openDb(dbLocation(config))
if (!config.databaseUrl) console.warn('No DATABASE_URL set: using the embedded test database in ./data. Set DATABASE_URL (Neon) for real use.')
if (config.production && !config.cloudinaryUrl) console.warn('CLOUDINARY_URL is not set: uploaded images will be lost when the server restarts.')
const hasAdmin = await db.get('SELECT 1 AS ok FROM users WHERE role = \'admin\' AND active')
if (!hasAdmin) console.warn('No admin account yet. Run: npm run create-admin')

createApp(config, db).listen(config.port, () => console.log(`API running on port ${config.port}`))
