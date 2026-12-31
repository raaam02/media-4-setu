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
    if (relPath === 'feed/posts.json' && !['krishna','ram','shiv','hanuman'].includes(item.category)) {
      fail(item.id + ' needs an approved Daily category')
    }
    for (const field of requiredFields) {
      if (item[field] == null || item[field] === '') {
        fail(`${relPath} (${item.id || 'unknown'}): missing "${field}"`)
      }
    }
    if (item.from && !/^\d{4}-\d\d-\d\dT(05|17):00$/.test(item.from)) {
      fail(`${relPath} (${item.id}): "from" must look like 2027-01-02T05:00 or T17:00`)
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

const libPath = path.join(root, 'stories/library.json')
if (fs.existsSync(libPath)) {
  const lib = JSON.parse(fs.readFileSync(libPath, 'utf8'))
  if (!Array.isArray(lib.items)) fail('stories/library.json: items must be array')
  for (const item of lib.items || []) {
    if (!item.id || !item.type || !item.god?.en || !item.title?.en || !Array.isArray(item.stanzas)) {
      fail(`stories/library.json (${item.id || 'unknown'}): invalid entry`)
    }
  }
  console.log(`stories/library.json: ${(lib.items || []).length} entries`)
}

if (errors > 0) process.exit(1)
