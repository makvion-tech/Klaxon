import path from 'node:path'

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production'
  return {
    production,
    port: Number(env.PORT) || 5000,
    // Neon (or any PostgreSQL) address. Blank = embedded test database in ./data (not allowed when live).
    databaseUrl: env.DATABASE_URL || '',
    localDbPath: path.resolve('data/pglite'),
    uploadDir: env.UPLOAD_DIR || path.resolve('data/uploads'),
    cloudinaryUrl: env.CLOUDINARY_URL || '',
    frontendUrl: env.FRONTEND_URL || '',
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) : 0,
    sessionHours: Number(env.SESSION_HOURS) || 8,
    bcryptRounds: Number(env.BCRYPT_ROUNDS) || 12,
    rateLimit: env.RATE_LIMIT !== 'off',
  }
}

export const dbLocation = config => {
  if (config.databaseUrl) return config.databaseUrl
  if (config.production) throw new Error('DATABASE_URL is not set. Add your Neon connection string in the environment variables.')
  return config.localDbPath
}
