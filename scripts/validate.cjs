const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
let errors = 0
let checked = 0

function fail(msg) {
  console.error('ERROR:', msg)
  errors++
}

function isWebp(filePath) {
  const buf = fs.readFileSync(filePath)
  return (
    buf.length >= 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  )
}

function validateManifest(relPath, requiredFields) {
  const fullPath = path.join(root, relPath)
  if (!fs.existsSync(fullPath)) {
    fail(`Missing manifest: ${relPath}`)
    return
  }
  const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'))
  if (typeof data.v !== 'number' || !Array.isArray(data.items)) {
    fail(`${relPath}: expected { v: number, items: array }`)
    return
  }
  const ids = new Set()
  for (const item of data.items) {
    for (const field of requiredFields) {
      if (item[field] == null || item[field] === '') {
        fail(`${relPath} (${item.id || 'unknown'}): missing "${field}"`)
      }
    }
    if (ids.has(item.id)) fail(`${relPath}: duplicate id "${item.id}"`)
    ids.add(item.id)

    for (const key of ['god', 'title', 'desc']) {
      if (!item[key]?.en || !item[key]?.hi) {
        fail(`${relPath} (${item.id}): "${key}" must have en and hi`)
      }
    }

    const mediaPath = path.join(root, item.file)
    if (fs.existsSync(mediaPath)) {
      if (!isWebp(mediaPath)) fail(`${item.file}: invalid WebP header`)
      checked++
    }
  }
  console.log(`${relPath}: ${data.items.length} entries (${checked} WebPs verified)`)
}

validateManifest('feed/posts.json', ['id', 'god', 'title', 'desc', 'file'])
validateManifest('stories/stories.json', [
  'id',
  'god',
  'title',
  'source',
  'desc',
  'file',
])

if (errors > 0) process.exit(1)
