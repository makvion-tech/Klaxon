import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','editor','support')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  must_change BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower ON users (lower(email));
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS categories_name_lower ON categories (lower(name));
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  description TEXT NOT NULL DEFAULT '',
  origin TEXT NOT NULL DEFAULT '',
  grade TEXT NOT NULL DEFAULT '',
  purity TEXT NOT NULL DEFAULT '',
  moisture TEXT NOT NULL DEFAULT '',
  min_order TEXT NOT NULL DEFAULT '',
  packaging TEXT NOT NULL DEFAULT '',
  unit TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  image_id TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'enquiry' CHECK (kind IN ('enquiry','quote')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  quantity TEXT NOT NULL DEFAULT '',
  product TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','replied','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`

// One small interface over both drivers: all() = rows, get() = first row, run() = {rows, rowCount}
function wrap(queryFn) {
  const run = async (sql, params = []) => {
    const r = await queryFn(sql, params)
    return { rows: r.rows, rowCount: r.rowCount ?? r.affectedRows ?? 0 }
  }
  return {
    run,
    all: async (sql, params) => (await run(sql, params)).rows,
    get: async (sql, params) => (await run(sql, params)).rows[0],
  }
}

// url: a postgres:// address (Neon, Render, Supabase...) for real use.
// ':memory:' (tests) or a folder path (local testing without a server) use an embedded PostgreSQL.
export async function openDb(url) {
  if (/^postgres(ql)?:\/\//.test(url || '')) {
    const pool = new pg.Pool({ connectionString: url, max: 10 })
    await pool.query(schema)
    return {
      ...wrap((s, p) => pool.query(s, p)),
      async tx(fn) {
        const c = await pool.connect()
        try {
          await c.query('BEGIN')
          const out = await fn(wrap((s, p) => c.query(s, p)))
          await c.query('COMMIT')
          return out
        } catch (e) {
          try { await c.query('ROLLBACK') } catch { /* connection already broken */ }
          throw e
        } finally { c.release() }
      },
      close: () => pool.end(),
    }
  }
  const { PGlite } = await import('@electric-sql/pglite')
  let dir
  if (url && url !== ':memory:') { fs.mkdirSync(path.dirname(path.resolve(url)), { recursive: true }); dir = url }
  const lite = new PGlite(dir)
  await lite.exec(schema)
  return {
    ...wrap((s, p) => lite.query(s, p)),
    tx: fn => lite.transaction(t => fn(wrap((s, p) => t.query(s, p)))),
    close: () => lite.close(),
  }
}
