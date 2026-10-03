import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
const rows = []
for (let offset = 0; offset < 2000; offset += 150) {
  const u = new URL('https://data.cityofnewyork.us/resource/5zhs-2jue.json')
  u.searchParams.set(
    '$where',
    'within_box(the_geom,40.717,-74.022,40.699,-73.999) AND height_roof > 0',
  )
  u.searchParams.set('$select', 'the_geom,bin,height_roof,construction_year')
  u.searchParams.set('$order', 'bin')
  u.searchParams.set('$limit', '150')
  u.searchParams.set('$offset', String(offset))
  const part = JSON.parse(
    execFileSync('curl.exe', ['-sS', '--fail', '--max-time', '30', u.href], {
      maxBuffer: 5e6,
      windowsHide: true,
    }),
  )
  rows.push(...part)
  console.log(rows.length)
  if (part.length < 150) break
}
fs.writeFileSync('.local-checks/lower-manhattan.json', JSON.stringify(rows))
