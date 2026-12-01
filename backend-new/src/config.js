import path from 'node:path'

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production'
  return {
    production,
    port: Number(env.PORT) || 5000,
    dbPath: env.DATABASE_PATH || path.resolve('data/app.db'),
    uploadDir: env.UPLOAD_DIR || path.resolve('data/uploads'),
    cloudinaryUrl: env.CLOUDINARY_URL || '',
    frontendUrl: env.FRONTEND_URL || '',
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) : 0,
    sessionHours: Number(env.SESSION_HOURS) || 8,
    bcryptRounds: Number(env.BCRYPT_ROUNDS) || 12,
    rateLimit: env.RATE_LIMIT !== 'off',
  }
}
