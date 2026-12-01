import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { HttpError } from './util.js'

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 30 },
}).single('image')

// Check the real file contents, not just the name the browser reports.
function sniff(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp'
  return null
}

export function createImageStore(config) {
  const useCloud = !!config.cloudinaryUrl
  let cloud
  const getCloud = async () => {
    if (!cloud) {
      const { v2 } = await import('cloudinary')
      v2.config({ cloudinary_url: config.cloudinaryUrl, secure: true })
      cloud = v2
    }
    return cloud
  }

  return {
    mode: useCloud ? 'cloudinary' : 'local',
    async save(file) {
      const ext = sniff(file.buffer)
      if (!ext) throw new HttpError(400, 'Image must be a JPG, PNG or WebP file.')
      if (useCloud) {
        const c = await getCloud()
        const result = await new Promise((resolve, reject) => {
          c.uploader.upload_stream({ folder: 'products', resource_type: 'image' }, (err, r) => (err ? reject(err) : resolve(r)))
            .end(file.buffer)
        })
        return { url: result.secure_url, id: result.public_id }
      }
      fs.mkdirSync(config.uploadDir, { recursive: true })
      const name = `${crypto.randomBytes(12).toString('hex')}.${ext}`
      fs.writeFileSync(path.join(config.uploadDir, name), file.buffer)
      return { url: `/uploads/${name}`, id: name }
    },
    async remove(id) {
      if (!id) return
      try {
        if (useCloud) await (await getCloud()).uploader.destroy(id)
        else fs.rmSync(path.join(config.uploadDir, path.basename(id)), { force: true })
      } catch (e) {
        console.error('Could not delete image', id, e.message)
      }
    },
  }
}
