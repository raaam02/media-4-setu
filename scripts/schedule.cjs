// Gives pictures a release time, in sets at 5 AM and 5 PM (the user's own time).
// node scripts/schedule.cjs 2027-01-02T05:00 id1 id2 ...   (4 in each set)
// Without ids, it lists the pictures that are still waiting.
const fs = require('node:fs')
const path = require('node:path')

const file = path.join(__dirname, '..', 'feed', 'posts.json')
const perSet = 4
const [first, ...ids] = process.argv.slice(2)
const data = JSON.parse(fs.readFileSync(file, 'utf8'))

const pad = (n) => String(n).padStart(2, '0')
const stamp = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`

if (!first) {
  const waiting = data.items.filter((item) => item.from && new Date(item.from) > new Date())
  for (const item of waiting) console.log(item.from, item.id)
  console.log(waiting.length + ' waiting')
  process.exit()
}
if (!/^\d{4}-\d\d-\d\dT(05|17):00$/.test(first) || !ids.length || new Set(ids).size !== ids.length)
  throw new Error('Give a first set such as 2027-01-02T05:00 and the picture ids, each once')

const start = new Date(first)
// Spreads the pictures evenly, so the last sets are not left with only one.
const sets = Math.ceil(ids.length / perSet)
ids.forEach((id, i) => {
  const item = data.items.find((entry) => entry.id === id)
  if (!item) throw new Error('Unknown picture: ' + id)
  const set = Math.floor((i * sets) / ids.length)
  item.from = stamp(
    new Date(start.getFullYear(), start.getMonth(), start.getDate(), start.getHours() + set * 12),
  )
})
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
console.log(`${ids.length} pictures in ${sets} sets`)
