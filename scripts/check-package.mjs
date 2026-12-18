// ด่านตรวจว่าแพ็กเกจที่จะส่งออกมีแต่ของที่ตั้งใจเปิด ไม่มีเอกสารภายในหลุดไปด้วย
//   node scripts/check-package.mjs
//
// ทำไมต้องมี ผู้ใช้สั่ง 2026-11-27 ว่าข้อมูลบริษัทห้ามหลุดออกไปเด็ดขาด
// ก่อนตั้ง files ใน package.json การ publish จะส่งทั้ง repo 1,292 ไฟล์ 24.4 MB
// รวมกติกาธุรกิจของ One CMS และ AI Adoption Tracker เอกสารภายใน และรหัสไฟล์ Figma
// ลบของที่ publish ไปแล้วออกจาก registry ไม่ได้จริง จึงต้องกันที่ด่านนี้ ไม่ใช่กันด้วยความระมัดระวัง
import { execFileSync } from 'node:child_process'

// npm ใส่สามไฟล์นี้ให้เสมอ ไม่ว่าจะตั้ง files ว่าอะไร
const ALWAYS = new Set(['package.json', 'README.md', 'LICENSE'])
// ขั้น 2 เสร็จแล้ว (2026-11-30) มี dist จริงจากการ build จึงปิดซอร์สกลับตามเดิม
// ของชั่วคราวในขั้น 1.5 ที่เคยเปิด components กับ tokens/output ถูกถอนออกแล้ว
const ALLOWED_PREFIXES = ['dist/']
// ไฟล์กฎสำหรับโปรเจกต์ที่ใช้ library ตั้งใจส่งออกไปกับแพ็กเกจ (ผู้ใช้สั่ง 2026-12-18)
// เพื่อให้กฎเรื่องทะเบียน Candidate ติดไปกับเวอร์ชัน ไม่ใช่ให้แต่ละโปรเจกต์คัดลอกไปเก็บเอง
// ไฟล์นี้ไม่มีข้อมูลบริษัท มีแต่กติกาการใช้ระบบออกแบบ
const ALLOWED_FILES = new Set(['octopus-rules.md'])
// ตาข่ายชั้นสอง เผื่อ files ถูกแก้จนรั่ว ชื่อพวกนี้ต้องไม่โผล่ในแพ็กเกจเด็ดขาด
const NEVER = [/^context\//, /^docs\//, /^candidates\//, /^scripts\//, /^prototype\//, /^\.storybook\//, /^foundations\//, /^molecules\//, /^organisms\//, /^tokens\/figma/, /^\.env/, /AGENTS\.md$/, /CLAUDE\.md$/]

// --ignore-scripts เพราะ prepack เรียก build ซึ่งพิมพ์ข้อความปนลงมาจน JSON พัง
// ด่านนี้ดูว่าอะไรจะหลุดออกไป ไม่ได้ดูว่า dist สร้างครบไหม จึงไม่ต้อง build ซ้ำ
// สคริปต์ prepare ของ package ถูกเรียกระหว่าง npm pack และพิมพ์ข้อความปนลงมา
// (--ignore-scripts ก็ยังกันไม่อยู่ในบาง npm) ข้อความบางบรรทัดขึ้นต้นด้วย [ เช่น [unplugin:dts]
// จึงไล่หาบรรทัดที่ขึ้นต้นด้วย [ จากท้ายมาหน้า แล้วลอง parse จนกว่าจะได้ JSON จริง
const raw = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const starts = [...raw.matchAll(/^\[/gm)].map((m) => m.index).reverse()
let info = null
for (const i of starts) {
  try {
    const parsed = JSON.parse(raw.slice(i))
    if (Array.isArray(parsed) && parsed[0]?.files) { info = parsed[0]; break }
  } catch {}
}
if (!info) {
  console.error('✗ อ่านรายการไฟล์จาก npm pack ไม่ได้ ผลที่ได้ไม่มี JSON ที่ใช้ได้')
  console.error(raw.slice(-400))
  process.exit(1)
}

const files = info.files.map((f) => f.path)

const outside = files.filter((f) => !ALWAYS.has(f) && !ALLOWED_FILES.has(f) && !ALLOWED_PREFIXES.some((p) => f.startsWith(p)))
const forbidden = files.filter((f) => NEVER.some((re) => re.test(f)))

if (forbidden.length > 0) {
  console.error(`✗ แพ็กเกจมีไฟล์ที่ห้ามส่งออก ${forbidden.length} ไฟล์`)
  for (const f of forbidden.slice(0, 20)) console.error(`  - ${f}`)
  process.exit(1)
}
if (outside.length > 0) {
  console.error(`✗ แพ็กเกจมีไฟล์นอกรายการที่อนุญาต (${ALLOWED_PREFIXES.join(', ')} และ ${[...ALLOWED_FILES].join(', ')}) ${outside.length} ไฟล์`)
  for (const f of outside.slice(0, 20)) console.error(`  - ${f}`)
  process.exit(1)
}
const mb = (info.unpackedSize / 1024 / 1024).toFixed(1)
console.log(`✓ แพ็กเกจมี ${files.length} ไฟล์ ${mb} MB อยู่ในรายการที่อนุญาตทั้งหมด (${ALLOWED_PREFIXES.join(', ')} และ ${[...ALLOWED_FILES].join(', ')}) ไม่มีเอกสารภายในหลุด`)
