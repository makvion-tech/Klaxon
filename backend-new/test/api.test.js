import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import request from 'supertest'
import { loadConfig } from '../src/config.js'
import { openDb } from '../src/db.js'
import { createApp } from '../src/app.js'

const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uploads-'))
const config = { ...loadConfig({}), bcryptRounds: 4, rateLimit: false, uploadDir }
let db, app
const PW = 'Password12345'
const H = { 'X-Requested-With': 'XMLHttpRequest' }
// 1x1 PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')

function addUser(email, role = 'admin', extra = {}) {
  const info = db.prepare('INSERT INTO users (name, email, password_hash, role, must_change, active) VALUES (?,?,?,?,?,?)')
    .run(email.split('@')[0], email, bcrypt.hashSync(PW, 4), role, extra.mustChange ? 1 : 0, extra.active === false ? 0 : 1)
  return info.lastInsertRowid
}
async function login(email, password = PW) {
  const agent = request.agent(app)
  const res = await agent.post('/api/auth/login').set(H).send({ email, password })
  return { agent, res }
}
const as = (agent, method, url) => agent[method](url).set(H)

before(() => {
  db = openDb(':memory:')
  app = createApp(config, db)
  addUser('boss@x.com', 'admin')
  addUser('second@x.com', 'admin')
  addUser('ed@x.com', 'editor')
  addUser('sup@x.com', 'support')
})
after(() => fs.rmSync(uploadDir, { recursive: true, force: true }))

test('login: wrong password and unknown email give the same message', async () => {
  const a = await login('boss@x.com', 'wrong-password1')
  const b = await login('nobody@x.com')
  assert.equal(a.res.status, 401)
  assert.equal(b.res.status, 401)
  assert.equal(a.res.body.message, b.res.body.message)
})

test('login: sets an HTTP-only cookie and never returns the password hash', async () => {
  const { res } = await login('boss@x.com')
  assert.equal(res.status, 200)
  const cookie = res.headers['set-cookie'][0]
  assert.match(cookie, /HttpOnly/i)
  assert.match(cookie, /SameSite=Strict/i)
  assert.ok(!JSON.stringify(res.body).includes('password'))
})

test('login: deactivated accounts cannot sign in', async () => {
  addUser('off@x.com', 'editor', { active: false })
  assert.equal((await login('off@x.com')).res.status, 401)
})

test('admin routes need a session', async () => {
  assert.equal((await as(request(app), 'get', '/api/admin/products')).status, 401)
  assert.equal((await as(request(app), 'get', '/api/auth/me')).status, 401)
})

test('state-changing requests without the header are blocked', async () => {
  const { agent } = await login('boss@x.com')
  const res = await agent.post('/api/admin/categories').send({ name: 'Blocked' })
  assert.equal(res.status, 403)
})

test('logout ends the session', async () => {
  const { agent } = await login('boss@x.com')
  assert.equal((await as(agent, 'get', '/api/auth/me')).status, 200)
  await as(agent, 'post', '/api/auth/logout')
  assert.equal((await as(agent, 'get', '/api/auth/me')).status, 401)
})

test('categories and products: create, list, edit, delete with an image', async () => {
  const { agent } = await login('ed@x.com')
  const cat = await as(agent, 'post', '/api/admin/categories').send({ name: 'Sesame Seed', description: 'Hulled and natural' })
  assert.equal(cat.status, 201)
  assert.equal(cat.body.category.slug, 'sesame-seed')
  assert.equal((await as(agent, 'post', '/api/admin/categories').send({ name: 'sesame seed' })).status, 409)

  const created = await as(agent, 'post', '/api/admin/products')
    .field('name', 'White Hulled Sesame').field('categoryId', cat.body.category.id)
    .field('origin', 'Nigeria').field('grade', 'Grade A').field('featured', 'true')
    .attach('image', PNG, { filename: 'a.png', contentType: 'image/png' })
  assert.equal(created.status, 201)
  const p = created.body.product
  assert.equal(p.slug, 'white-hulled-sesame')
  assert.ok(p.image.startsWith('/uploads/'))
  const file = path.join(uploadDir, path.basename(p.image))
  assert.ok(fs.existsSync(file))

  const dup = await as(agent, 'post', '/api/admin/products').field('name', 'White Hulled Sesame').field('categoryId', cat.body.category.id)
  assert.equal(dup.body.product.slug, 'white-hulled-sesame-2')

  const edited = await as(agent, 'patch', `/api/admin/products/${p.id}`)
    .field('name', 'White Hulled Sesame Premium').field('categoryId', cat.body.category.id).field('removeImage', 'true')
  assert.equal(edited.status, 200)
  assert.equal(edited.body.product.slug, 'white-hulled-sesame') // slug stays stable
  assert.equal(edited.body.product.image, '')
  assert.ok(!fs.existsSync(file)) // old image cleaned up

  const list = await as(agent, 'get', '/api/admin/products?search=premium')
  assert.equal(list.body.total, 1)

  assert.equal((await as(agent, 'delete', `/api/admin/categories/${cat.body.category.id}`)).status, 409) // still has products
  assert.equal((await as(agent, 'delete', `/api/admin/products/${p.id}`)).status, 200)
})

test('uploads: rejects a non-image disguised as a PNG, and oversize files', async () => {
  const { agent } = await login('ed@x.com')
  const cat = db.prepare('SELECT id FROM categories LIMIT 1').get()
  const fake = await as(agent, 'post', '/api/admin/products').field('name', 'Fake').field('categoryId', cat.id)
    .attach('image', Buffer.from('<script>alert(1)</script>'), { filename: 'x.png', contentType: 'image/png' })
  assert.equal(fake.status, 400)
  const big = await as(agent, 'post', '/api/admin/products').field('name', 'Big').field('categoryId', cat.id)
    .attach('image', Buffer.alloc(6 * 1024 * 1024), { filename: 'x.png', contentType: 'image/png' })
  assert.equal(big.status, 400)
  assert.equal(db.prepare("SELECT COUNT(*) n FROM products WHERE name IN ('Fake','Big')").get().n, 0)
})

test('roles: editor cannot read inbox or team; support cannot edit products', async () => {
  const ed = (await login('ed@x.com')).agent
  assert.equal((await as(ed, 'get', '/api/admin/enquiries')).status, 403)
  assert.equal((await as(ed, 'get', '/api/admin/users')).status, 403)
  const sup = (await login('sup@x.com')).agent
  assert.equal((await as(sup, 'get', '/api/admin/enquiries')).status, 200)
  assert.equal((await as(sup, 'get', '/api/admin/products')).status, 200)
  assert.equal((await as(sup, 'post', '/api/admin/categories').send({ name: 'Nope' })).status, 403)
  assert.equal((await as(sup, 'get', '/api/admin/users')).status, 403)
})

test('public site: only published products; forms land in the inbox; reviews wait for approval', async () => {
  const cat = db.prepare('SELECT id FROM categories LIMIT 1').get()
  const { agent } = await login('ed@x.com')
  await as(agent, 'post', '/api/admin/products').field('name', 'Visible Cocoa').field('categoryId', cat.id)
  await as(agent, 'post', '/api/admin/products').field('name', 'Hidden Draft').field('categoryId', cat.id).field('published', 'false')
  const pub = await request(app).get('/api/products')
  const names = pub.body.data.map(p => p.name)
  assert.ok(names.includes('Visible Cocoa'))
  assert.ok(!names.includes('Hidden Draft'))
  assert.equal((await request(app).get('/api/products/hidden-draft')).status, 404)
  assert.equal((await request(app).get('/api/products/visible-cocoa')).status, 200)

  assert.equal((await request(app).post('/api/enquiries').send({ name: 'Ada', email: 'ada@buyer.com', message: 'Price for 20ft?', kind: 'quote' })).status, 201)
  assert.equal((await request(app).post('/api/enquiries').send({ name: 'Bot', email: 'b@b.com', message: 'spam', website: 'http://spam' })).status, 201)
  assert.equal((await request(app).post('/api/enquiries').send({ name: 'Bad', email: 'nope', message: 'x' })).status, 400)
  assert.equal(db.prepare('SELECT COUNT(*) n FROM enquiries').get().n, 1) // bot dropped

  assert.equal((await request(app).post('/api/reviews').send({ name: 'Ada', rating: 5, comment: 'Great' })).status, 201)
  assert.equal((await request(app).post('/api/reviews').send({ name: 'Ada', rating: 9, comment: 'Great' })).status, 400)
  assert.equal((await request(app).get('/api/reviews')).body.data.length, 0)

  const sup = (await login('sup@x.com')).agent
  const pending = (await as(sup, 'get', '/api/admin/reviews?status=pending')).body.items
  assert.equal(pending.length, 1)
  await as(sup, 'patch', `/api/admin/reviews/${pending[0].id}`).send({ status: 'approved' })
  assert.equal((await request(app).get('/api/reviews')).body.data.length, 1)

  const enq = (await as(sup, 'get', '/api/admin/enquiries')).body.items[0]
  assert.equal(enq.kind, 'quote')
  assert.equal((await as(sup, 'patch', `/api/admin/enquiries/${enq.id}`).send({ status: 'replied' })).body.item.status, 'replied')
  assert.equal((await as(sup, 'patch', `/api/admin/enquiries/${enq.id}`).send({ status: 'bogus' })).status, 400)
})

test('website compatibility: shapes, product reviews, quote form and old route names', async () => {
  const { agent } = await login('ed@x.com')
  const cat = db.prepare('SELECT id FROM categories LIMIT 1').get()
  const made = await as(agent, 'post', '/api/admin/products').field('name', 'Compat Ginger').field('categoryId', cat.id).field('featured', 'true')
    .attach('image', PNG, { filename: 'a.png', contentType: 'image/png' })
  const prod = made.body.product

  const list = await request(app).get('/api/products?limit=12&page=1&search=compat')
  assert.equal(list.body.pagination.total, 1)
  const card = list.body.data[0]
  assert.equal(card.isFeatured, true)
  assert.equal(card.isAvailable, true)
  assert.ok(card.imageUrl.startsWith('/uploads/'))
  assert.equal(card._count.feedbacks, 0)
  assert.equal(card.category.slug.length > 0, true)
  assert.equal((await request(app).get('/api/products/featured')).body.data.some(p => p.name === 'Compat Ginger'), true)
  assert.ok((await request(app).get('/api/categories')).body.data.length >= 1)

  // review for a product: hidden until approved, then shows with average rating
  assert.equal((await request(app).post('/api/feedback').send({ name: 'Kofi', email: 'k@b.com', rating: 4, comment: 'Good', productId: prod.id })).status, 201)
  assert.equal((await request(app).post('/api/feedback').send({ name: 'Kofi', rating: 4, comment: 'Good', productId: 99999 })).status, 404)
  assert.equal((await request(app).get(`/api/products/${prod.slug}`)).body.data.feedbacks.length, 0)
  const sup = (await login('sup@x.com')).agent
  const pend = (await as(sup, 'get', '/api/admin/reviews?status=pending')).body.items.find(v => v.name === 'Kofi')
  assert.equal(pend.product, 'Compat Ginger')
  await as(sup, 'patch', `/api/admin/reviews/${pend.id}`).send({ status: 'approved' })
  const detail = (await request(app).get(`/api/products/${prod.slug}`)).body.data
  assert.equal(detail.feedbacks.length, 1)
  assert.equal(detail.avgRating, 4)
  assert.equal(detail._count.feedbacks, 1)

  // quote form from the product page, and the plain contact form
  assert.equal((await request(app).post('/api/inquiries').send({ name: 'Ada', email: 'a@b.com', company: 'X', country: 'Germany', quantity: '50 MT', message: 'Price?', productId: prod.id })).status, 201)
  assert.equal((await request(app).post('/api/inquiries').send({ name: 'Bo', email: 'bo@b.com', company: '', message: 'Hello' })).status, 201)
  const items = (await as(sup, 'get', '/api/admin/enquiries?search=germany')).body.items
  assert.equal(items.length, 1)
  assert.equal(items[0].kind, 'quote')
  assert.equal(items[0].product, 'Compat Ginger')
  assert.equal(items[0].quantity, '50 MT')
  const plain = (await as(sup, 'get', '/api/admin/enquiries?search=hello')).body.items[0]
  assert.equal(plain.kind, 'enquiry')
})

test('upgrade: an older database gains the new columns without losing data', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'old-'))
  const file = path.join(dir, 'old.db')
  const Database = (await import('better-sqlite3')).default
  const old = new Database(file)
  old.exec("CREATE TABLE enquiries (id INTEGER PRIMARY KEY, kind TEXT NOT NULL DEFAULT 'enquiry', name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', product TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now')));" +
    "CREATE TABLE reviews (id INTEGER PRIMARY KEY, name TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', rating INTEGER NOT NULL, comment TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')));" +
    "INSERT INTO enquiries (name,email,message) VALUES ('Old','o@o.com','kept');")
  old.close()
  const upgraded = openDb(file)
  assert.equal(upgraded.prepare('SELECT message FROM enquiries').get().message, 'kept')
  assert.ok(upgraded.prepare('PRAGMA table_info(reviews)').all().some(c => c.name === 'product_id'))
  assert.ok(upgraded.prepare('PRAGMA table_info(enquiries)').all().some(c => c.name === 'quantity'))
  upgraded.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

test('SQL-looking search text is treated as plain text', async () => {
  const { agent } = await login('ed@x.com')
  const res = await as(agent, 'get', "/api/admin/products?search=' OR 1=1 --")
  assert.equal(res.status, 200)
  assert.equal(res.body.total, 0)
})

test('team: admin creates a person, who must set a new password before doing anything', async () => {
  const { agent } = await login('boss@x.com')
  const made = await as(agent, 'post', '/api/admin/users').send({ name: 'New Person', email: 'new@x.com', role: 'editor', password: 'TempPass12345' })
  assert.equal(made.status, 201)
  assert.equal(made.body.user.mustChangePassword, true)
  assert.equal((await as(agent, 'post', '/api/admin/users').send({ name: 'Dup', email: 'NEW@x.com', role: 'editor', password: 'TempPass12345' })).status, 409)
  assert.equal((await as(agent, 'post', '/api/admin/users').send({ name: 'Weak', email: 'weak@x.com', role: 'editor', password: 'short' })).status, 400)
  assert.equal((await as(agent, 'post', '/api/admin/users').send({ name: 'Bad', email: 'bad@x.com', role: 'owner', password: 'TempPass12345' })).status, 400)

  const n = await login('new@x.com', 'TempPass12345')
  assert.equal(n.res.body.user.mustChangePassword, true)
  const blocked = await as(n.agent, 'get', '/api/admin/products')
  assert.equal(blocked.status, 403)
  assert.equal(blocked.body.code, 'PASSWORD_CHANGE_REQUIRED')
  assert.equal((await as(n.agent, 'post', '/api/auth/change-password').send({ currentPassword: 'TempPass12345', newPassword: 'short' })).status, 400)
  assert.equal((await as(n.agent, 'post', '/api/auth/change-password').send({ currentPassword: 'wrong', newPassword: 'BrandNew12345' })).status, 400)
  assert.equal((await as(n.agent, 'post', '/api/auth/change-password').send({ currentPassword: 'TempPass12345', newPassword: 'BrandNew12345' })).status, 200)
  assert.equal((await as(n.agent, 'get', '/api/admin/products')).status, 200)
  assert.equal((await login('new@x.com', 'TempPass12345')).res.status, 401)
})

test('team: promote to admin, demote, and changes apply immediately', async () => {
  const { agent } = await login('boss@x.com')
  const id = addUser('promo@x.com', 'editor')
  const promo = (await login('promo@x.com')).agent
  assert.equal((await as(promo, 'get', '/api/admin/users')).status, 403)
  assert.equal((await as(agent, 'patch', `/api/admin/users/${id}`).send({ role: 'admin' })).body.user.role, 'admin')
  assert.equal((await as(promo, 'get', '/api/admin/users')).status, 200) // same session, new role
  await as(agent, 'patch', `/api/admin/users/${id}`).send({ role: 'support' })
  assert.equal((await as(promo, 'get', '/api/admin/users')).status, 403)
})

test('team: deactivating or removing someone signs them out at once', async () => {
  const { agent } = await login('boss@x.com')
  const id = addUser('gone@x.com', 'editor')
  const gone = (await login('gone@x.com')).agent
  assert.equal((await as(gone, 'get', '/api/auth/me')).status, 200)
  await as(agent, 'patch', `/api/admin/users/${id}`).send({ active: false })
  assert.equal((await as(gone, 'get', '/api/auth/me')).status, 401)
  assert.equal((await as(agent, 'delete', `/api/admin/users/${id}`)).status, 200)
  assert.equal((await as(agent, 'delete', `/api/admin/users/${id}`)).status, 404)
})

test('team: admins cannot remove, demote or deactivate themselves', async () => {
  const { agent, res } = await login('boss@x.com')
  const me = res.body.user.id
  assert.equal((await as(agent, 'delete', `/api/admin/users/${me}`)).status, 400)
  assert.equal((await as(agent, 'patch', `/api/admin/users/${me}`).send({ role: 'editor' })).status, 400)
  assert.equal((await as(agent, 'patch', `/api/admin/users/${me}`).send({ active: false })).status, 400)
  assert.equal((await as(agent, 'patch', `/api/admin/users/${me}`).send({ name: 'Boss Renamed' })).status, 200)
})

test('team: reset password forces a change and signs the person out', async () => {
  const { agent } = await login('boss@x.com')
  const id = addUser('reset@x.com', 'editor')
  const victim = (await login('reset@x.com')).agent
  assert.equal((await as(agent, 'post', `/api/admin/users/${id}/reset-password`).send({ password: 'weak' })).status, 400)
  assert.equal((await as(agent, 'post', `/api/admin/users/${id}/reset-password`).send({ password: 'ResetPass12345' })).status, 200)
  assert.equal((await as(victim, 'get', '/api/auth/me')).status, 401)
  assert.equal((await login('reset@x.com', 'ResetPass12345')).res.body.user.mustChangePassword, true)
})

test('team: two admins removing each other at the same moment leaves exactly one admin', async () => {
  db.prepare("DELETE FROM users WHERE email NOT IN ('boss@x.com','second@x.com')").run()
  const a = await login('boss@x.com')
  const b = await login('second@x.com')
  const [r1, r2] = await Promise.all([
    as(a.agent, 'delete', `/api/admin/users/${b.res.body.user.id}`),
    as(b.agent, 'delete', `/api/admin/users/${a.res.body.user.id}`),
  ])
  const codes = [r1.status, r2.status].sort()
  assert.ok(codes[0] === 200 && codes[1] >= 400, `got ${codes}`)
  assert.equal(db.prepare("SELECT COUNT(*) n FROM users WHERE role='admin' AND active=1").get().n, 1)
})

test('stats: dashboard numbers hide inbox data from editors', async () => {
  addUser('ed2@x.com', 'editor')
  const ed = (await login('ed2@x.com')).agent
  const res = await as(ed, 'get', '/api/admin/stats')
  assert.equal(res.status, 200)
  assert.equal(res.body.newEnquiries, null)
  assert.deepEqual(res.body.recentEnquiries, [])
})
