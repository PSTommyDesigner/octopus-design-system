// สร้าง index.ts ที่รากจากโฟลเดอร์ใน components/ เพื่อให้จุดเข้าของ package ตรงกับของจริงเสมอ
//   node scripts/generate-entry.mjs           เขียนไฟล์
//   node scripts/generate-entry.mjs --check   ไม่เขียน แค่เทียบว่าไฟล์ที่ commit ไว้ตรงกับที่สร้างได้ไหม
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const CHECK = process.argv.includes('--check')
const OUT = path.join(ROOT, 'index.ts')

const names = fs
  .readdirSync(path.join(ROOT, 'components'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(ROOT, 'components', d.name, 'index.ts')))
  .map((d) => d.name)
  .sort()

const header = `/**
 * Octopus Design System จุดเข้าหลักของ package
 *
 * โปรเจกต์ที่ใช้ import ได้สองทาง
 *   import { Table } from 'octopus-design-system'
 *   import { Table } from 'octopus-design-system/components/Table'
 *
 * ⚠️ ไฟล์นี้สร้างด้วย scripts/generate-entry.mjs จากโฟลเดอร์ใน components/
 *    เพิ่ม component ใหม่แล้วรัน npm run build ไฟล์นี้จะอัปเดตเอง ห้ามแก้ด้วยมือ
 *
 * ⚠️ CSS ไม่ได้มากับไฟล์นี้ โปรเจกต์ที่ใช้ต้องโหลดเองหนึ่งครั้ง
 *    import 'octopus-design-system/tokens.css'
 *    import 'octopus-design-system/typography.css'
 *    import 'octopus-design-system/styles.css'
 *    และโหลดฟอนต์ Prompt กับ Sarabun เอง ไลบรารีไม่โหลดฟอนต์ให้
 */
`
// ลงท้ายด้วย /index.js เพราะไฟล์ .d.ts ที่ build ออกมาจะคัดลอกเส้นทางนี้ไปตรง ๆ
// โปรเจกต์ที่ตั้ง moduleResolution เป็น nodenext ต้องการเส้นทางเต็ม ไม่งั้นหา type ที่รากไม่เจอ
const body = names.map((n) => `export * from './components/${n}/index.js';`).join('\n')
const content = `${header}${body}\n`

if (CHECK) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : ''
  if (current !== content) {
    console.error('✗ index.ts ไม่ตรงกับโฟลเดอร์ใน components/ รัน npm run build:entry แล้ว commit ใหม่')
    process.exit(1)
  }
  console.log(`✓ index.ts ตรงกับ component ${names.length} ตัว`)
} else {
  fs.writeFileSync(OUT, content)
  console.log(`✓ เขียน index.ts จาก component ${names.length} ตัว`)
}
