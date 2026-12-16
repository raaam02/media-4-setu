import { execSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
let sharp
try {
  sharp = require('sharp')
} catch {
  sharp = require('D:\\An Organization\\scripts\\node_modules\\sharp')
}

/**
 * Usage:
 *   node scripts/convert-images.mjs feed [count=5] [--from=<dir>] [--push]
 *   node scripts/convert-images.mjs stories [ids=hill,shabari,...] [--from=<dir>] [--push]
 *   node scripts/convert-images.mjs deities <names=radha,ram,...> [--from=<dir>] [--push]
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoDir = path.resolve(__dirname, '..')

const args = process.argv.slice(2)
const pushFlag = args.includes('--push')
const fromArg = args.find((a) => a.startsWith('--from='))
const positional = args.filter((a) => !a.startsWith('--'))

const section = positional[0]
const targetArg = positional[1]
const sourceDir = fromArg
  ? path.resolve(fromArg.slice('--from='.length))
  : 'C:\\Users\\RAM PRAJAPATI\\Downloads'

if (!section || !['feed', 'stories', 'deities'].includes(section)) {
  console.error(
    'Usage:\n' +
      '  node scripts/convert-images.mjs feed [count=5] [--from=<dir>] [--push]\n' +
      '  node scripts/convert-images.mjs stories [id1,id2,...] [--from=<dir>] [--push]\n' +
      '  node scripts/convert-images.mjs deities <name1,name2,...> [--from=<dir>] [--push]',
  )
  process.exit(1)
}

const imageExts = new Set(['.png', '.jpg', '.jpeg', '.webp'])
function latestImages(count) {
  if (!fs.existsSync(sourceDir)) {
    console.error(`Source directory not found: ${sourceDir}`)
    process.exit(1)
  }
  const files = fs
    .readdirSync(sourceDir)
    .filter((f) => imageExts.has(path.extname(f).toLowerCase()))
    .map((f) => {
      const fullPath = path.join(sourceDir, f)
      return { name: f, fullPath, mtime: fs.statSync(fullPath).mtimeMs }
    })
    .sort((a, b) => a.mtime - b.mtime)
    .slice(-count)

  if (files.length === 0) {
    console.error(`No image files found in ${sourceDir}`)
    process.exit(1)
  }
  return files
}

async function convertPair(inputPath, fullOut, thumbOut, fullSize, thumbSize) {
  await sharp(inputPath)
    .resize(fullSize[0], fullSize[1], { fit: 'cover' })
    .webp({ quality: 85 })
    .toFile(fullOut)

  if (thumbOut && thumbSize) {
    await sharp(inputPath)
      .resize(thumbSize[0], thumbSize[1], { fit: 'cover' })
      .webp({ quality: 75 })
      .toFile(thumbOut)
  }
}

if (section === 'feed') {
  const count = Number.parseInt(targetArg ?? '5', 10)
  const outDir = path.join(repoDir, 'feed')
  fs.mkdirSync(outDir, { recursive: true })
  const existingNums = fs
    .readdirSync(outDir)
    .map((f) => /^(\d+)\.webp$/.exec(f))
    .filter(Boolean)
    .map((m) => Number.parseInt(m[1], 10))
  let nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1
  const files = latestImages(count)

  for (const file of files) {
    const num = String(nextNum++).padStart(2, '0')
    const fullOut = path.join(outDir, `${num}.webp`)
    const thumbOut = path.join(outDir, `${num}_t.webp`)
    await convertPair(file.fullPath, fullOut, thumbOut, [1080, 1350], [400, 500])
    const kb = (fs.statSync(fullOut).size / 1024).toFixed(1)
    const tkb = (fs.statSync(thumbOut).size / 1024).toFixed(1)
    console.log(`${file.name} -> feed/${num}.webp (${kb} KB), ${num}_t.webp (${tkb} KB)`)
  }
} else if (section === 'stories') {
  const outDir = path.join(repoDir, 'stories')
  fs.mkdirSync(outDir, { recursive: true })
  const manifest = JSON.parse(
    fs.readFileSync(path.join(outDir, 'stories.json'), 'utf8'),
  )
  const ids = targetArg
    ? targetArg.split(',').map((s) => s.trim()).filter(Boolean)
    : manifest.items
        .map((item) => item.id)
        .filter((id) => !fs.existsSync(path.join(outDir, `${id}.webp`)))

  if (ids.length === 0) {
    console.error('No story IDs specified and all existing stories already have .webp files.')
    process.exit(1)
  }
  const files = latestImages(ids.length)
  for (let i = 0; i < files.length; i++) {
    const id = ids[i]
    const fullOut = path.join(outDir, `${id}.webp`)
    const thumbOut = path.join(outDir, `${id}_t.webp`)
    await convertPair(files[i].fullPath, fullOut, thumbOut, [1280, 720], [480, 270])
    const kb = (fs.statSync(fullOut).size / 1024).toFixed(1)
    const tkb = (fs.statSync(thumbOut).size / 1024).toFixed(1)
    console.log(`${files[i].name} -> stories/${id}.webp (${kb} KB), ${id}_t.webp (${tkb} KB)`)
  }
} else if (section === 'deities') {
  if (!targetArg) {
    console.error('Provide comma-separated deity names, e.g. radha,ram,shiva')
    process.exit(1)
  }
  const names = targetArg.split(',').map((s) => s.trim()).filter(Boolean)
  const outDir = path.join(repoDir, 'deities')
  fs.mkdirSync(outDir, { recursive: true })
  const files = latestImages(names.length)
  for (let i = 0; i < files.length; i++) {
    const name = names[i]
    const fullOut = path.join(outDir, `${name}.webp`)
    await convertPair(files[i].fullPath, fullOut, null, [768, 768], null)
    const kb = (fs.statSync(fullOut).size / 1024).toFixed(1)
    console.log(`${files[i].name} -> deities/${name}.webp (${kb} KB)`)
  }
}

execSync('node scripts/validate.cjs', { cwd: repoDir, stdio: 'inherit' })

if (pushFlag) {
  execSync('git add .', { cwd: repoDir, stdio: 'inherit' })
  execSync(`git commit -m "feat(${section}): add converted webp images"`, {
    cwd: repoDir,
    stdio: 'inherit',
  })
  execSync('git push origin main', { cwd: repoDir, stdio: 'inherit' })
}
