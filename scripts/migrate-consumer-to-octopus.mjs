#!/usr/bin/env node
// ตัวแปลงชื่อสำหรับโปรเจกต์ที่ติดตั้ง design system ตัวนี้ไปใช้ (ATS, One CMS และตัวอื่นในอนาคต)
//
// ใช้ตอนโปรเจกต์ย่อยจะเลื่อนจาก commit เก่าที่ยังเป็น ntgds มาใช้ commit ที่เปลี่ยนชื่อแล้ว
// รันในรากของโปรเจกต์ย่อย ไม่ใช่ในรีโปนี้
//
//   node migrate-consumer-to-octopus.mjs /path/to/ats-prototype          ลองดูเฉย ๆ ไม่แก้
//   node migrate-consumer-to-octopus.mjs /path/to/ats-prototype --apply  แก้จริง
//
// สิ่งที่เปลี่ยน
//   --ntg-            เป็น --otpds-          ตัวแปร CSS ทุกตัว
//   ntg-typography-   เป็น otpds-typography- ชื่อคลาส preset ตัวอักษร
//   nation-design-system เป็น octopus-design-system  ชื่อแพ็กเกจใน package.json และใน import
//
// สิ่งที่ไม่แตะ
//   ntgds1 ntgds2 เป็นชื่อ palette ที่ผูกกับตัวแปรในไฟล์ออกแบบ ไม่ใช่ prefix
//   โฟลเดอร์ .git node_modules dist build .next out storybook-static และไฟล์ที่ไม่ใช่ข้อความ
//
// หลังรันเสร็จ ต้องแก้บรรทัดติดตั้งใน package.json ให้ชี้ repo ชื่อใหม่ด้วย แล้ว npm install ใหม่
//   "octopus-design-system": "github:PSTommyDesigner/octopus-design-system#<commit>"
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.argv[2]
const APPLY = process.argv.includes('--apply')

if (!ROOT) {
  console.error('ต้องส่ง path ของโปรเจกต์ย่อยมาด้วย เช่น')
  console.error('  node scripts/migrate-consumer-to-octopus.mjs ~/path/to/project')
  process.exit(1)
}
if (!fs.existsSync(ROOT)) {
  console.error('ไม่พบโฟลเดอร์นี้บนเครื่อง: ' + path.resolve(ROOT))
  console.error('ถ้า path มีช่องว่าง ต้องใส่เครื่องหมายคำพูดครอบ เช่น  ~/"IT Project/ชื่อโปรเจกต์"')
  process.exit(1)
}
if (!fs.statSync(ROOT).isDirectory()) {
  console.error('path นี้ไม่ใช่โฟลเดอร์: ' + path.resolve(ROOT))
  process.exit(1)
}

const SKIP_DIR = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'storybook-static', '.turbo', 'coverage'])
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.pdf', '.zip', '.mp4', '.lock'])

// ลำดับสำคัญ ตัวยาวก่อนตัวสั้น และ ntg- ปลอดภัยเพราะ ntgds1 ntgds2 ไม่มีขีดต่อท้าย ntg
const RULES = [
  ['--ntg-', '--otpds-'],
  ['ntg-typography-', 'otpds-typography-'],
  ['nation-design-system', 'octopus-design-system'],
]

const counts = Object.fromEntries(RULES.map(([a]) => [a, 0]))
const touched = []

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIR.has(e.name)) walk(path.join(dir, e.name))
      continue
    }
    if (!e.isFile() || SKIP_EXT.has(path.extname(e.name).toLowerCase())) continue
    const p = path.join(dir, e.name)
    let src
    try { src = fs.readFileSync(p, 'utf8') } catch { continue }
    if (src.includes('\u0000')) continue

    let out = src
    let changed = 0
    for (const [from, to] of RULES) {
      const n = out.split(from).length - 1
      if (!n) continue
      out = out.split(from).join(to)
      counts[from] += n
      changed += n
    }
    if (changed) {
      touched.push([path.relative(ROOT, p), changed])
      if (APPLY) fs.writeFileSync(p, out)
    }
  }
}

walk(path.resolve(ROOT))
touched.sort((a, b) => b[1] - a[1])

console.log(APPLY ? '=== แก้แล้ว ===' : '=== ลองดูเฉย ๆ ยังไม่แก้ ใส่ --apply เพื่อแก้จริง ===')
for (const [k, v] of Object.entries(counts)) console.log(String(v).padStart(6), k)
const total = Object.values(counts).reduce((a, b) => a + b, 0)
console.log('รวม', total, 'แห่ง ใน', touched.length, 'ไฟล์')
if (touched.length) {
  console.log('\nไฟล์ที่แก้เยอะสุด')
  for (const [f, n] of touched.slice(0, 15)) console.log(String(n).padStart(6), f)
}
if (APPLY && total) {
  console.log('\nอย่าลืมแก้บรรทัดติดตั้งใน package.json ให้ชี้ repo ชื่อใหม่ แล้ว npm install ใหม่')
}
