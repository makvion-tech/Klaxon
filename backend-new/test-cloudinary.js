import { v2 as cloudinary } from 'cloudinary'

const raw = process.env.CLOUDINARY_URL || ''
console.log('CLOUDINARY_URL present:', Boolean(raw))

const m = raw.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/)
if (!m) {
  console.log('Format is wrong. It must be cloudinary://KEY:SECRET@CLOUD_NAME with no quotes or spaces.')
  process.exit(1)
}
const [, key, secret, cloud] = m
console.log('cloud name:', JSON.stringify(cloud), '| key length:', key.length, '| secret length:', secret.length)

// 1. Raw request, so we can see Cloudinary's actual answer
const auth = Buffer.from(`${key}:${secret}`).toString('base64')
const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/usage`, {
  headers: { Authorization: `Basic ${auth}` },
})
console.log('usage check:', res.status, (await res.text()).slice(0, 300))

// 2. A real upload of a 1x1 image, then delete it
try {
  const out = await cloudinary.uploader.upload(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    { folder: 'test' }
  )
  console.log('upload OK:', out.secure_url)
  await cloudinary.uploader.destroy(out.public_id)
} catch (e) {
  console.log('upload FAILED:', e)
}