import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import { loadUser, requireAuth, requireRole, requireAjaxHeader, blockUntilPasswordChanged } from './auth.js'
import { createImageStore } from './upload.js'
import { HttpError } from './util.js'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import categoryRoutes from './routes/categories.js'
import productRoutes from './routes/products.js'
import inboxRoutes from './routes/inbox.js'
import statsRoutes from './routes/stats.js'
import publicRoutes from './routes/public.js'

export function createApp(config, db) {
  const app = express()
  app.disable('x-powered-by')
  if (config.trustProxy) app.set('trust proxy', config.trustProxy)

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  if (config.frontendUrl) {
    app.use(cors({ origin: config.frontendUrl, credentials: true, allowedHeaders: ['Content-Type', 'X-Requested-With'] }))
  }
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  const limiter = (windowMs, max, message) => rateLimit({
    windowMs, max, standardHeaders: true, legacyHeaders: false,
    skip: () => !config.rateLimit,
    handler: (_req, _res, next) => next(new HttpError(429, message)),
  })
  const loginLimiter = limiter(15 * 60_000, 10, 'Too many sign-in attempts. Try again in 15 minutes.')
  const formLimiter = limiter(60 * 60_000, 20, 'Too many submissions. Please try again later.')

  const images = createImageStore(config)
  if (images.mode === 'local') app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', index: false }))

  app.use(loadUser(db))
  const ctx = { db, config, images, loginLimiter, formLimiter }

  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.use('/api', publicRoutes(ctx))

  app.use('/api/auth', requireAjaxHeader, authRoutes(ctx))

  const admin = express.Router()
  admin.use(requireAjaxHeader, requireAuth, blockUntilPasswordChanged)
  admin.use('/stats', statsRoutes(ctx))
  admin.use('/products', productRoutes(ctx))
  admin.use('/categories', categoryRoutes(ctx))
  admin.use('/users', requireRole('admin'), userRoutes(ctx))
  admin.use('/', inboxRoutes(ctx))
  app.use('/api/admin', admin)

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found.')))

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.name === 'MulterError') {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'Could not read the upload.'
      return res.status(400).json({ message: msg })
    }
    if (err.code === '23505') return res.status(409).json({ message: 'That already exists.' })
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid request.' })
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message, code: err.code })
    console.error(err)
    res.status(500).json({ message: 'Something went wrong on our side. Please try again.' })
  })

  return app
}
