#!/usr/bin/env node
/**
 * ดึงเอกสารทุกใบของหน้าชั้น Atoms (Identity) ในไฟล์ออกแบบ Figma ผ่าน REST API
 * แล้วเก็บเป็น foundations/<Folder>/<key>-doc.json ให้หน้า Atoms (Identity)/<NN> <Page> ใน Storybook อ่าน
 * หน้าชั้น Molecules เก็บที่ molecules/<Folder>/ ให้หน้า Molecules (Element)/<NN> <Page> อ่าน
 * หน้าชั้น Organisms เก็บที่ organisms/<Folder>/ ให้หน้า Organisms (Component)/<NN> <Page> อ่าน
 *
 * ทำไมต้องมี (ผู้ใช้สั่ง 2026-10-28 ให้ Storybook มีหน้า Atoms ตามไฟล์ออกแบบ)
 *   เอกสารในไฟล์ออกแบบมีตารางหลายร้อยแถวพร้อมคำอธิบายที่มีแค่ใน Figma
 *   ถ้าพิมพ์ตามด้วยมือจะดริฟต์ทันทีที่ไฟล์ออกแบบเปลี่ยน จึงดึงจากของจริงแล้วรันใหม่เมื่อหน้านั้นเปลี่ยน
 *
 * การใช้
 *   node scripts/extract-figma-atom-doc.mjs color          หน้าที่รองรับอยู่ใน PAGES ข้างล่าง
 *   npm run figma:atom-doc -- typography
 *
 * ต้องมี FIGMA_TOKEN กับ FIGMA_FILE_KEY ใน .env
 *
 * ⚠️ REST คืนตัวแปรเป็น id สคริปต์แปลงเป็นชื่อด้วย tokens/figma-variable-ids.json แบบเดียวกับ extract-figma-layers.mjs
 *    ถ้าเจอ id ที่ไม่รู้จัก จะเขียนรายการไว้ที่ foundations/<Folder>/missing-ids.json แล้วหยุด
 *    ให้ agent ดึงชื่อผ่าน Figma Plugin API (use_figma) มาเติมในไฟล์ map แล้วรันใหม่
 * ⚠️ ตัวแปร CSS และคลาส .otpds-typography-* ที่อ้างถึงต้องมีอยู่จริงใน tokens/output/css ถ้าไม่มีจะหยุดและบอกชื่อที่หาไม่เจอ
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = Object.fromEntries(
  fs.existsSync(path.join(ROOT, '.env'))
    ? fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split('\n').filter(l => /^[A-Z_]+=/.test(l)).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, '')] })
    : [],
)
const TOKEN = process.env.FIGMA_TOKEN || env.FIGMA_TOKEN
const FILE = process.env.FIGMA_FILE_KEY || env.FIGMA_FILE_KEY
if (!TOKEN || !FILE) { console.error('ต้องมี FIGMA_TOKEN และ FIGMA_FILE_KEY ใน .env'); process.exit(2) }

// หน้าที่ดึงได้ skip คือเอกสารที่ไม่ใช่เนื้อหาของระบบ เช่นชิ้นส่วนทำเอกสาร
const PAGES = {
  color: { page: '01 Color', folder: 'Color', skip: ['Base Components (internal)'] },
  typography: { page: '03 Typography', folder: 'Typography', skip: [] },
  grid: { page: '04 Grid', folder: 'Grid', skip: [] },
  effect: { page: '05 Effect', folder: 'Effect', skip: ['Base Components (internal)'] },
  shape: { page: '06 Shape', folder: 'Shape', skip: [] },
  space: { page: '07 Space', folder: 'Space', skip: [] },
  logo: { page: '08 Logo', folder: 'Logo', skip: [], logos: true },
  // ไม่เอาธงประเทศ (ผู้ใช้สั่ง 2026-10-28) ธงคือต้นฉบับขนาด 32x24 ซึ่งไม่มีกลุ่มอื่นใช้ขนาดนี้
  'third-party': { page: '09 Third-party Logos', folder: 'ThirdPartyLogos', skip: [], logos: true, noLogo: (w, h) => w === 32 && h === 24 },
  // ชั้น Molecules เก็บที่ molecules/ (ผู้ใช้อนุมัติ 2026-11-04)
  // หน้า 10 เหลือชุด mockup-media ชุดเดียว (กรอบภาพลายหมากรุก 8 ตัวเดิมลบแล้ว 2026-11-12) อ่านเป็นตัวอย่างให้วาดด้วย MockupMedia จริง ไม่ export ภาพแล้ว
  frame: { page: '10 Frame', folder: 'Frame', root: 'molecules', skip: [], components: ['mockup-media'] },
  // ตัวอย่างในหน้านี้เป็นชิ้นงานของชุดที่มี component จริงในโค้ด สคริปต์เก็บชื่อชุดกับค่าของแต่ละชิ้น ให้หน้าเอกสารวาดด้วย component จริง
  // แทนการ export ภาพ (ผู้ใช้อนุมัติ 2026-11-04) components คือชื่อชุดใน Figma ที่อ่านเป็นตัวอย่าง
  avatar: { page: '11 Avatar', folder: 'Avatar', root: 'molecules', skip: [], components: ['avatar-image', 'avatar-icon', 'avatar-monogram', 'avatar-number', 'avatar-label', 'avatar-group', '_avatar-online-indicator'] },
  // ชุดปุ่มใช้ชื่อเดียวกันทุกตระกูล ตระกูลจึงมาจากเอกสารที่ชุดนั้นอยู่ (families: ชื่อเอกสาร -> ตระกูลในโค้ด)
  buttons: { page: '12 Buttons', folder: 'Buttons', root: 'molecules', skip: [], components: ['semi-rounded-button', 'pill-button', 'semi-rounded-icon-button', 'circular-icon-button', 'link-button', 'link-icon-button'], families: { 'Brand Button': 'brand', 'Error Button': 'error', 'Neutral Button': 'neutral', 'Alpha Button': 'alpha' } },
  input: { page: '13 Input', folder: 'Input', root: 'molecules', skip: [], components: ['text-field', 'text-area', 'tag-field'] },
  toggles: { page: '14 Toggles', folder: 'Toggles', root: 'molecules', skip: [], components: ['toggle'] },
  checkbox: { page: '15 Checkbox', folder: 'Checkbox', root: 'molecules', skip: [], components: ['checkbox', 'text-checkbox'] },
  radio: { page: '16 Radio', folder: 'Radio', root: 'molecules', skip: [], components: ['radio', 'text-radio'] },
  // ใน Figma ไม่มีค่า value เป็นตัวเลข หัวจับวางตามความยาวส่วนที่เติมสี สคริปต์จึงคำนวณค่าจากรูปทรง (sliderValue) ผู้ใช้อนุมัติ 2026-11-05
  // แท็บเดี่ยวในโค้ดวาดเป็น Tabs หนึ่งแท็บ (ผู้ใช้อนุมัติ 2026-11-05) กลุ่มแท็บเก็บแท็บข้างในไว้ใน children และไอคอนในแท็บอ่านจากชิ้นงานไอคอนข้างใน (innerIcon)
  tabs: { page: '18 Tabs', folder: 'Tabs', root: 'molecules', skip: [], components: ['segmented-tab', 'underline-tab', 'segmented-tab-group', 'underline-tab-group'], groups: { 'segmented-tab-group': 'segmented-tab', 'underline-tab-group': 'underline-tab' }, innerIcon: true },
  sliders: { page: '17 Sliders', folder: 'Sliders', root: 'molecules', skip: [], components: ['slider', 'range-slider', 'slider-handle'], sliderValue: true },
  toasts: { page: '19 Toasts & Banners', folder: 'ToastsBanners', root: 'molecules', skip: [], components: ['toast', 'banner'] },
  // value-label ในหน้า 20 เป็นชุดเก่าที่ยังใช้แกน Dark Mode กับ Arrow แบบเดิม (tokens/figma-components.json) จึงไม่อ่าน
  tooltips: { page: '20 Tooltips', folder: 'Tooltips', root: 'molecules', skip: [], components: ['tooltip', 'tooltip-arrow'] },
  // ชุดแท็ก 14 ชุดใช้ชื่อเดียวกันทุกตระกูลสี ตระกูลจึงมาจากเอกสารที่ชุดนั้นอยู่ เหมือนหน้า 12 Buttons
  tags: { page: '21 Tags', folder: 'Tags', root: 'molecules', skip: [], components: ['semi-rounded-tag', 'pill-tag', 'number-tag', 'pill-number-tag', 'image-tag', 'pill-image-tag', 'checkbox-tag', 'pill-checkbox-tag', 'indicator-tag', 'pill-indicator-tag', 'icon-tag', 'circular-icon-tag', 'link-tag', 'link-icon-tag'], families: { 'Neutral Tags': 'neutral', 'Brand Tags': 'brand', 'Red Tags': 'red', 'Green Tags': 'green', 'Yellow Tags': 'yellow', 'Cyan Tags': 'cyan', 'Blue Tags': 'blue', 'Bamboo Tags': 'bamboo', 'Purple Tags': 'purple', 'Pink Tags': 'pink', 'Brown Tags': 'brown' } },
  // ชุด do-info-card dont-info-card how-to-read-info-card ในเอกสาร Base Components เป็นการ์ดของเอกสาร ไม่ใช่การ์ดข่าว จึงไม่อ่านเป็นตัวอย่าง
  card: { page: '25 Card', folder: 'Card', root: 'molecules', skip: [], components: ['vertical-news-card', 'horizontal-news-card', 'news-list-card', 'video-list-card', 'text-on-image-square-card', 'text-on-image-wide-card', 'ranking-item-card', 'ranking-list-card', 'timeline-image-card', 'wide-image-card', 'portrait-image-card', 'wide-ranking-image-card', 'portrait-ranking-image-card', '_ranking-number', '_timeline-year-label', '_timeline-divider', '_timeline-event-item'] },
  // ชั้น Organisms เก็บที่ organisms/ (ผู้ใช้อนุมัติ 2026-11-10) ให้หน้า Organisms (Component)/<NN> <Page> อ่าน
  dropdowns: { page: '29 Dropdowns', folder: 'Dropdowns', root: 'organisms', skip: [], components: ['dropdown', 'dropdown-menu', '_dropdown-option', '_dropdown-group-header'] },
  // เซลตาราง 24 ตัวในหน้านี้เป็น component เดี่ยว ไม่ใช่ชุด จึงเปิด standalone ให้อ่านเป็นตัวอย่างได้
  // โค้ดไม่มี component ของเซลแยก (มีแค่ Table ทั้งตาราง) หน้าเอกสารจึงขึ้นข้อความแทน (ผู้ใช้ตัดสิน 2026-11-10)
  table: { page: '30 Table', folder: 'Table', root: 'organisms', skip: [], standalone: true, components: ['caption-table-cell', 'header-table-cell', 'header-select-table-cell', 'select-table-cell', 'text-table-cell', 'number-table-cell', 'currency-table-cell', 'index-table-cell', 'date-table-cell', 'badge-table-cell', 'tag-table-cell', 'user-table-cell', 'avatar-group-table-cell', 'link-table-cell', 'action-table-cell', 'star-table-cell', 'icon-table-cell', 'progress-bar-table-cell', 'hierarchy-color-cell', 'light-color-cell', 'dark-color-cell', 'header-color-cell', 'number-color-cell', 'description-color-cell'] },
  // bar-chart กับ _bar-chart-point เป็น component เดี่ยว จึงเปิด standalone เหมือนหน้า 28
  // pie-chart กับ _pie-chart-legend-item เพิ่ม 2026-11-13 เป็นชุดปกติ (pie-chart แกน size 5 ขนาด)
  chart: { page: '31 Chart', folder: 'Chart', root: 'organisms', skip: [], standalone: true, components: ['bar-chart', '_bar-chart-bar', '_bar-chart-legend-item', '_bar-chart-point', 'pie-chart', '_pie-chart-legend-item'] },
  // ปุ่มไอคอน 2 ชุดคือตัวอย่างปุ่มปิดในหัวข้อของที่เกี่ยวข้อง
  modal: { page: '32 Modal', folder: 'Modal', root: 'organisms', skip: [], components: ['modal', 'semi-rounded-icon-button', 'circular-icon-button'] },
  dividers: { page: '26 Dividers', folder: 'Dividers', root: 'molecules', skip: [], components: ['horizontal-divider', 'vertical-divider'] },
  // อ่านเฉพาะชุดที่ประกอบเสร็จแล้ว ไม่อ่าน _breadcrumb-item เพราะโค้ดไม่มี component ของชั้นเดี่ยว
  // Breadcrumb ในโค้ดถือว่าชั้นสุดท้ายคือหน้าปัจจุบันเสมอ จึงวาดชั้นที่กดได้เดี่ยว ๆ ให้ตรงกับ Figma ไม่ได้
  breadcrumb: { page: '27 Breadcrumb', folder: 'Breadcrumb', root: 'molecules', skip: [], components: ['breadcrumb'] },
  // _stepper-phase วาดได้จริงด้วย Stepper ที่มี Phase เดียว ส่วนแกน connector คือสถานะของ Phase ถัดไป จึงวาดเป็นสอง Phase
  stepper: { page: '28 Stepper', folder: 'Stepper', root: 'molecules', skip: [], components: ['_stepper-phase', 'stepper'] },
  pagination: { page: '24 Pagination', folder: 'Pagination', root: 'molecules', skip: [], components: ['pagination', '_pagination-number-button', '_pagination-ellipsis'] },
  progress: { page: '23 Progress Bars', folder: 'ProgressBars', root: 'molecules', skip: [], components: ['progress-bar', 'circular-progress-bar', 'semi-circular-progress-bar'] },
  // ชุดป้าย 5 ชุดใช้ชื่อเดียวกันทุกตระกูลสี เหมือนหน้า 21 Tags
  badge: { page: '22 Badge', folder: 'Badge', root: 'molecules', skip: [], components: ['semi-rounded-badge', 'pill-badge', 'semi-rounded-icon-badge', 'circular-icon-badge', 'link-badge'], families: { 'Neutral Badge': 'neutral', 'Brand Badge': 'brand', 'Red Badge': 'red', 'Green Badge': 'green', 'Yellow Badge': 'yellow', 'Cyan Badge': 'cyan', 'Blue Badge': 'blue', 'Purple Badge': 'purple', 'Pink Badge': 'pink', 'Bamboo Badge': 'bamboo', 'Brown Badge': 'brown' } },
}
const KEY = process.argv[2]
if (!PAGES[KEY]) { console.error(`ใช้: node scripts/extract-figma-atom-doc.mjs <${Object.keys(PAGES).join('|')}>`); process.exit(2) }
const PAGE = PAGES[KEY].page
const SKIP = new Set(PAGES[KEY].skip)
const BASE = PAGES[KEY].root ?? 'foundations'
const OUT = path.join(ROOT, `${BASE}/${PAGES[KEY].folder}/${KEY}-doc.json`)
const MISSING = path.join(ROOT, `${BASE}/${PAGES[KEY].folder}/missing-ids.json`)
const TYPO_CLASSES = new Set([...fs.readFileSync(path.join(ROOT, 'tokens/output/css/typography.css'), 'utf8').matchAll(/^\.(otpds-typography-[\w-]+)\s*\{/gm)].map(m => m[1]))
// ชื่อตระกูลฟอนต์ในไฟล์ออกแบบ เป็นตัวแปรตระกูลฟอนต์ฝั่งโค้ด และน้ำหนักเป็นตัวแปรความหนา
const FAMILY_VAR = { Prompt: '--otpds-typography-font-family-primary', Sarabun: '--otpds-typography-font-family-article' }
const WEIGHT_VAR = { 400: '--otpds-typography-font-weight-regular', 500: '--otpds-typography-font-weight-medium', 600: '--otpds-typography-font-weight-bold' }
const VAR_NAMES = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens/figma-variable-ids.json'), 'utf8'))
const CSS = fs.readFileSync(path.join(ROOT, 'tokens/output/css/variables.css'), 'utf8')
const CSS_VARS = new Set([...CSS.matchAll(/^\s*(--otpds-[\w-]+):/gm)].map(m => m[1]))
// ตัวแปรที่บล็อก [data-theme="dark"] ประกาศทับ และค่าที่ :root ชี้ต่อ ใช้หาว่าช่อง "โหมดมืด" ต้องอ่านตัวแปรไหน
const darkStart = CSS.indexOf('[data-theme="dark"]')
const DARK_VARS = new Set([...CSS.slice(darkStart).matchAll(/^\s*(--otpds-[\w-]+):/gm)].map(m => m[1]))
const ROOT_REFS = Object.fromEntries([...CSS.slice(0, darkStart).matchAll(/^\s*(--otpds-[\w-]+):\s*var\((--otpds-[\w-]+)\)/gm)].map(m => [m[1], m[2]]))
// ตัวแปรของ component (เช่น --otpds-icon-brand-primary) ถูกคำนวณที่ :root ครั้งเดียว ใส่ data-theme="dark" ที่กล่องเล็ก ๆ จึงไม่เปลี่ยนค่า
// ช่องโหมดมืดจึงต้องไล่ var() ลงไปจนเจอตัวแปร semantic ที่บล็อก dark ประกาศทับ ถ้าไม่เจอแปลว่าสีไม่เปลี่ยนตามโหมด
const DARK_REFS = Object.fromEntries([...CSS.slice(darkStart).matchAll(/^\s*(--otpds-[\w-]+):\s*var\((--otpds-[\w-]+)\)/gm)].map(m => [m[1], m[2]]))
// ชื่อสีดิบปลายทาง เช่น --otpds-color-text-brand-primary ไล่ไปจนเจอ --otpds-color-brand-600 ได้ป้าย brand-600
// ป้ายในตารางของไฟล์ออกแบบเป็นข้อความที่พิมพ์ไว้ บางแถวไม่ตรงกับตัวแปรจริงแล้ว จึงอ่านป้ายจากตัวแปรแทน
function primitiveOf(cssVar, dark) {
  let v = cssVar
  for (let i = 0; i < 12; i++) {
    const next = (dark && DARK_REFS[v]) || ROOT_REFS[v]
    if (!next) break
    v = next
  }
  return v.replace(/^--otpds-color-/, '').replace(/^base-(white|black)$/, 'base-$1-100')
}
function darkVarOf(cssVar) {
  for (let v = cssVar, i = 0; v && i < 10; v = ROOT_REFS[v], i++) if (DARK_VARS.has(v)) return v
  return cssVar
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
async function api(p) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`https://api.figma.com/v1/files/${FILE}${p}`, { headers: { 'X-Figma-Token': TOKEN } })
    if (r.status === 429 && attempt < 6) {
      const wait = Number(r.headers.get('retry-after')) * 1000 || 20000 * (attempt + 1)
      process.stderr.write(`  429 รอ ${Math.round(wait / 1000)} วิ แล้วลองใหม่\n`)
      await sleep(wait)
      continue
    }
    if (!r.ok) throw new Error(`Figma API ${r.status} ${p}: ${(await r.text()).slice(0, 200)}`)
    return r.json()
  }
}

const missing = new Set()
const stale = []
const badVars = []
// ชื่อตัวแปร Figma เป็นตัวแปร CSS เช่น color/text/brand/primary เป็น --otpds-color-text-brand-primary
function cssVarOf(node, where) {
  const id = node?.boundVariables?.fills?.[0]?.id
  if (!id) return null
  const key = id.replace(/^VariableID:/, '')
  const full = VAR_NAMES[key]
  if (!full) { missing.add(key); return null }
  const name = full.split('::')[1]
  const cssVar = '--otpds-' + name.replace(/\//g, '-')
  if (!CSS_VARS.has(cssVar)) badVars.push(`${where}: ${full} เป็น ${cssVar} ไม่มีใน variables.css`)
  return cssVar
}
// ชั้นที่ซ่อนไว้ (visible: false) ไม่ใช่เนื้อหา เช่น supporting text ที่ปิดอยู่ในเซลตาราง
const findAll = (n, pred, acc = []) => { if (n.visible === false) return acc; if (pred(n)) acc.push(n); for (const k of n.children ?? []) findAll(k, pred, acc); return acc }
// "Supporting text" คือข้อความตัวอย่างของเซลตาราง หน้า 01 ซ่อนแล้ว (2026-11-03) แต่หน้าอื่นอาจยังค้าง จึงไม่นับเป็นเนื้อหา
const PLACEHOLDER = new Set(['Supporting text'])
const texts = (n) => findAll(n, x => x.type === 'TEXT' && !PLACEHOLDER.has(x.characters.trim())).map(x => x.characters)
const fontSize = (n) => n.style?.fontSize ?? 0
const isCell = (n) => /-(table|color)-cell$|color-badge$/.test(n.name)
const rampSteps = (ramp) => [...CSS_VARS].map(v => v.match(new RegExp(`^--otpds-color-${ramp}-(\\d+)$`))?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b)

const ROOT_VALUES = Object.fromEntries([...CSS.slice(0, darkStart).matchAll(/^\s*(--otpds-[\w-]+):\s*([^;]+);/gm)].map(m => [m[1], m[2].trim()]))
// ชื่อภาพ grid ใน Figma เป็นชื่อชุด token เช่น nation-platform-2023-full-hd เป็น --otpds-grid-nation-digital-fullhd-*
const GRID_SYSTEM = { 'nation-group-2022': 'v2022', 'nation-platform-2023': 'nation-digital', 'nation-group-2026': 'v2026' }
const GRID_DEVICE = { 'full-hd': 'fullhd', desktop: 'desktop', 'tablet-horizontal': 'tablet-h', 'tablet-vertical': 'tablet-v', mobile: 'mobile' }
// px ในไฟล์ออกแบบ -> ตัวแปรระยะ --otpds-size-space-* ที่ค่าเท่ากัน ไม่เจอให้ลงรายการ badVars
function spaceVar(px, where) {
  const v = Object.keys(ROOT_VALUES).find(k => k.startsWith('--otpds-size-space-') && ROOT_VALUES[k] === `${px}px`)
  if (!v) badVars.push(`${where}: ไม่มี token ระยะ ${px}px`)
  return v ?? null
}
const gridMismatch = []
function needVar(v, where) { if (!CSS_VARS.has(v)) badVars.push(`${where}: ${v} ไม่มีใน variables.css`); return v }
const effectMismatch = []
const spaceMismatch = []
// ต้นฉบับโลโก้ที่เอกสารใช้ ชื่อไฟล์ -> id ของ component แม่ เก็บไว้ export เป็น SVG ตอนท้าย (ผู้ใช้ตัดสิน 2026-11-02 ให้ไฟล์อยู่เฉพาะหน้าเอกสาร)
const logoFiles = new Map()
const isLogo = (n) => Boolean(PAGES[KEY].logos) && (n.type === 'COMPONENT' || n.type === 'INSTANCE') && !/header|info-card|-cell$/i.test(n.name)
const isExcludedLogo = (n) => { const b = n?.absoluteBoundingBox; return Boolean(b && PAGES[KEY].noLogo?.(Math.round(b.width), Math.round(b.height))) }
const logoOf = (n) => n.children?.find(isLogo) ?? n.children?.find(c => c.name === 'box')?.children?.find(isLogo)
// ขนาดอ่านจากชิ้นงานจริง ตัวอย่างที่ผิดตั้งใจยืดสัดส่วน ขนาดจึงต่างจากต้นฉบับได้
function logoBlock(n, label, frame) {
  // ชื่อต้นฉบับซ้ำกันได้ เช่น c++ กับ c# หรือธง 2 ชิ้นชื่อเดียวกัน ไฟล์จึงแยกตาม id ของต้นฉบับ
  const id = n.componentId ?? n.id
  const base = n.name.replace(/[^a-z0-9-]+/gi, '-')
  let file = base
  for (let i = 2; logoFiles.has(file) && logoFiles.get(file) !== id; i++) file = `${base}-${i}`
  logoFiles.set(file, id)
  const { width, height } = n.absoluteBoundingBox
  // ในตารางต้นฉบับโลโก้วางบนกล่องพื้นสี ความกว้างกล่องกับช่องอ่านจากไฟล์ออกแบบ ส่วนภาพตัวอย่างในเอกสารวางลอย
  const box = frame?.children?.find(c => c.name === 'box')?.absoluteBoundingBox.width
  // ระยะห่างของกริดที่วางชิ้นนี้อ่านจากเฟรมแม่ (กริดโลโก้ 16 ตัวอย่างในภาพรวม 40 กับ 32 กรอบหน้า 10 คือ 24) และความกว้างช่องจากเฟรมของชิ้น
  const grid = frame?.parent
  const gap = grid?.layoutMode && grid.layoutMode !== 'NONE' ? { gap: spaceVar(grid.itemSpacing ?? 0, `${label} gap`), ...(grid.layoutWrap === 'WRAP' ? { rowGap: spaceVar(grid.counterAxisSpacing ?? 0, `${label} rowGap`) } : {}) } : {}
  const cell = frame ? Math.round(frame.absoluteBoundingBox.width) : 0
  return { type: 'logo', file, label, width: Math.round(width), height: Math.round(height), ...(box ? { box: Math.round(box), cell } : cell > Math.round(width) ? { cell } : {}), ...gap }
}
// แถวสเกลระยะห่าง ชื่อตัวแปร + ค่า + แถบความยาว ชื่อและค่าที่แสดงมาจาก token ส่วนตัวเลขในไฟล์ออกแบบใช้เทียบเท่านั้น
const isSpaceRow = (n) => n.type === 'FRAME' && n.children?.some(c => c.name === 'track') && /^size\/space\//.test(n.children?.find(c => c.type === 'TEXT')?.characters.trim() ?? '')
function spaceBlock(n, where) {
  const [nameNode, pxNode, usageNode] = n.children.filter(c => c.type === 'TEXT')
  const name = nameNode.characters.trim()
  const cssVar = needVar('--otpds-' + name.replace(/\//g, '-'), where)
  const px = parseFloat(ROOT_VALUES[cssVar])
  const bar = findAll(n.children.find(c => c.name === 'track'), x => x.name === 'bar')[0]
  const figPx = parseFloat(pxNode.characters)
  if (figPx !== px) spaceMismatch.push(`${where}: ${name} ป้ายเขียน ${figPx} token ${px}`)
  if ((bar ? Math.round(bar.absoluteBoundingBox.width) : 0) !== px) spaceMismatch.push(`${where}: ${name} แถบยาว ${bar ? Math.round(bar.absoluteBoundingBox.width) : 0} token ${px}`)
  return { type: 'space', name, cssVar, value: ROOT_VALUES[cssVar], usage: usageNode?.characters.trim() ?? '', fill: bar ? cssVarOf(bar, `${where} ${name}`) : null }
}
// ชื่อ effect style ในไฟล์ออกแบบ จับคู่กับตัวแปร CSS
function effectOf(styleName) {
  let m
  if ((m = styleName.match(/^Shadows\/(Bottom|Top|Center)\/(xs|sm|md|lg|xl)$/))) return { kind: 'shadow', cssVar: `--otpds-shadows-${m[1].toLowerCase()}-${m[2]}` }
  if ((m = styleName.match(/^Background Blur\/(xs|sm|md|lg|xl)$/))) return { kind: 'blur', cssVar: `--otpds-effect-background-blur-${m[1]}` }
  if ((m = styleName.match(/^focused-ring\/(\w+)-focused-ring$/))) return { kind: 'ring', cssVar: `--otpds-focused-ring-${m[1]}` }
  return null
}
// เทียบค่าเอฟเฟคในไฟล์ออกแบบกับค่าของตัวแปร CSS ถ้าไม่ตรงจดไว้ ไม่หยุด
function checkEffect(where, kind, cssVar, fx) {
  const css = ROOT_VALUES[cssVar] ?? ''
  if (!fx) { effectMismatch.push(`${where}: ไม่เจอเอฟเฟคในภาพ`); return }
  if (kind === 'blur') {
    if (fx.radius !== parseFloat(css)) effectMismatch.push(`${where}: เบลอ ไฟล์ออกแบบ ${fx.radius} token ${css}`)
    return
  }
  const m = css.match(/^(-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/)
  if (!m) { effectMismatch.push(`${where}: อ่านค่า ${cssVar} ไม่ได้ (${css})`); return }
  const c = fx.color ?? {}
  const fig = [fx.offset?.x ?? 0, fx.offset?.y ?? 0, fx.radius ?? 0, fx.spread ?? 0, Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255), Math.round(c.a * 100) / 100]
  const tok = m.slice(1).map(Number)
  if (fig.some((v, i) => v !== tok[i])) effectMismatch.push(`${where}: ไฟล์ออกแบบ ${fig.join(' ')} token ${tok.join(' ')}`)
}
const STYLE_NAME = /^[a-z]+(-[a-z]+)*(\/[a-z0-9-]+)+$/

// มุมโค้ง (06 Shape) REST เก็บ binding ของมุมไว้ที่ rectangleCornerRadii หรือแยกต่อมุม
const CORNER_KEYS = [['RECTANGLE_TOP_LEFT_CORNER_RADIUS', 'topLeftRadius'], ['RECTANGLE_TOP_RIGHT_CORNER_RADIUS', 'topRightRadius'], ['RECTANGLE_BOTTOM_RIGHT_CORNER_RADIUS', 'bottomRightRadius'], ['RECTANGLE_BOTTOM_LEFT_CORNER_RADIUS', 'bottomLeftRadius']]
const radiusMismatch = []
function radiusVars(n, where) {
  const bv = n.boundVariables ?? {}
  const radii = n.rectangleCornerRadii ?? (n.cornerRadius != null ? [n.cornerRadius, n.cornerRadius, n.cornerRadius, n.cornerRadius] : [0, 0, 0, 0])
  return CORNER_KEYS.map(([rest, plugin], i) => {
    const id = (bv.rectangleCornerRadii?.[rest] ?? bv[plugin])?.id
    if (!id) return { figma: radii[i], name: null, cssVar: null }
    const key = id.replace(/^VariableID:/, '')
    const full = VAR_NAMES[key]
    if (!full) { missing.add(key); return { figma: radii[i], name: null, cssVar: null } }
    const name = full.split('::')[1]
    const cssVar = '--otpds-' + name.replace(/\//g, '-')
    if (!CSS_VARS.has(cssVar)) { radiusMismatch.push(`${where}: ตัวแปร ${name} ใน Figma ไม่มีในโค้ด (${cssVar})`); return { figma: radii[i], name, cssVar: null } }
    if (parseFloat(ROOT_VALUES[cssVar]) !== radii[i]) radiusMismatch.push(`${where}: ${name} ไฟล์ออกแบบ ${radii[i]} token ${ROOT_VALUES[cssVar]}`)
    return { figma: radii[i], name, cssVar }
  })
}
// กล่องตัวอย่างมุมโค้งหนึ่งขั้น = เฟรมที่มีลูกชื่อ swatch กับข้อความกำกับ
const isRadiusSample = (n) => n.type === 'FRAME' && n.children?.some(c => c.name === 'swatch' && c.type === 'FRAME') && n.children.some(c => c.type === 'TEXT')
function radiusBlock(n, where) {
  const sw = n.children.find(c => c.name === 'swatch')
  const corners = radiusVars(sw, `${where} ${n.name}`)
  const [label = '', meta = ''] = texts(n).map(t => t.trim())
  // ชื่อตัวแปรที่พิมพ์ในไฟล์ออกแบบต้องตรงกับตัวแปรที่ผูกจริง ถ้าไม่ตรงจดเป็นงานค้างของหน้านั้น
  const real = corners[0].name?.replace(/\/(top|bottom)-(left|right)(?=\/|$)/, '') ?? null
  // ป้ายย่อขั้นขนาดได้ เช่น input/radius แทน input/radius/md ถือว่าตรง ถ้าชื่อ component ต่างกันจึงจด
  if (real && !real.startsWith(label)) { const msg = `${where}: ป้าย ${label} ตัวแปรที่ผูกจริงคือ ${real}`; if (!stale.includes(msg)) stale.push(msg) }
  return { type: 'radius', step: n.name, label: real ?? label, meta, corners: corners.map(c => c.cssVar), figma: corners.map(c => c.figma), fill: cssVarOf(sw, `${where} ${n.name}`), stroke: strokeVarOf(sw) }
}
const strokeVarOf = (n) => {
  const id = n?.boundVariables?.strokes?.[0]?.id
  const full = id && VAR_NAMES[id.replace(/^VariableID:/, '')]
  return full ? '--otpds-' + full.split('::')[1].replace(/\//g, '-') : null
}
// ภาพหลักการกล่องซ้อน (Nested Radius) มุมโค้งเป็นตัวเลขใหญ่เพื่อให้เห็นความต่าง ไม่ใช่ค่าจริงของระบบ
// จึงเก็บค่าจากไฟล์ออกแบบตรง ๆ (ผู้ใช้ตัดสิน 2026-11-02) สีพื้นยังอ่านจากตัวแปร

// ภาพเอฟเฟค = INSTANCE หรือ COMPONENT ที่มีกล่อง Preview และป้าย Info บอกชื่อ effect style
const isEffect = (n) => (n.type === 'INSTANCE' || n.type === 'COMPONENT') && n.children?.some(c => c.name === 'Preview') && n.children.some(c => c.name === 'Info' && effectOf(texts(c)[0]?.trim() ?? ''))
function effectBlock(n, where, label) {
  const style = texts(n.children.find(c => c.name === 'Info'))[0].trim()
  const { kind, cssVar } = effectOf(style)
  needVar(cssVar, `${where} ${style}`)
  const preview = n.children.find(c => c.name === 'Preview')
  // วงแหวนโฟกัสในไฟล์ออกแบบอยู่ที่ปุ่มข้างในกล่อง Preview ส่วนเงากับเบลออยู่ที่กล่องเอง
  const fx = findAll(preview, x => x.effects?.some(e => e.visible !== false))[0]?.effects.find(e => e.visible !== false)
  checkEffect(`${where} ${style}`, kind, cssVar, fx)
  // variant ที่อยู่ในชุด (COMPONENT_SET) วางในแผงพื้นรองของชุด เช่น Shadow Components หน้าเอกสารวาดแผงตาม
  return { type: 'effect', kind, style, cssVar, label, ...(n.type === 'COMPONENT' && n.parent?.type === 'COMPONENT_SET' ? { panel: true } : {}) }
}

// ตัวอย่าง component: ชิ้นงาน (INSTANCE) หรือ variant (COMPONENT ในชุด) ของชุดที่อยู่ใน PAGES[KEY].components
// ค่าของชิ้นอ่านจาก componentProperties ส่วน variant อ่านจากชื่อ variant แล้วเติมค่าตั้งต้นของข้อความและ boolean จากชุด
const COMPONENT_SETS = new Set(PAGES[KEY].components ?? [])
const propName = (k) => k.split('#')[0]
// ข้อมูล component ที่ REST ส่งมาพร้อม nodes ชื่อชั้นของชิ้นงานตั้งใหม่ได้ (เช่น "Button / Brand" ทั้งที่เป็น semi-rounded-button)
// ชื่อชุดจึงอ่านจากชุดจริงของชิ้นงาน ส่วนตระกูลอ่านจากเอกสารที่ชุดนั้นอยู่ (SET_FAMILY เติมก่อนเริ่มอ่านเอกสาร)
const COMP_META = {}, SET_META = {}, SET_FAMILY = {}
const setIdOf = (n) => n.type === 'INSTANCE' ? COMP_META[n.componentId]?.componentSetId : n.type === 'COMPONENT' && n.parent?.type === 'COMPONENT_SET' ? n.parent.id : null
// standalone: หน้าที่ชิ้นงานเป็น component เดี่ยว ไม่อยู่ในชุด (เช่น เซลตารางหน้า 28) ใช้ชื่อ component จริงแทนชื่อชุด
//   เปิดเฉพาะหน้าที่ตั้งไว้ หน้าอื่นอ่านแบบเดิมทุกอย่าง
const setOf = (n) => n.type === 'INSTANCE' ? (SET_META[setIdOf(n)]?.name ?? (PAGES[KEY].standalone ? COMP_META[n.componentId]?.name : undefined) ?? n.name) : n.type === 'COMPONENT' && n.parent?.type === 'COMPONENT_SET' ? n.parent.name : n.type === 'COMPONENT' && PAGES[KEY].standalone ? n.name : null
// ไอคอนที่สลับใส่ (INSTANCE_SWAP) เก็บเป็นรหัสชิ้นงาน แปลงเป็นชื่อไอคอนในโค้ดจากชื่อ component เช่น status-&-feedback/add เป็น add
const iconName = (id) => COMP_META[id]?.name?.split('/').pop() ?? id
const isComponentSample = (n) => (n.type === 'INSTANCE' || n.type === 'COMPONENT') && COMPONENT_SETS.has(setOf(n))
function componentProps(n) {
  const family = SET_FAMILY[setIdOf(n)]
  if (n.type === 'INSTANCE') return { ...Object.fromEntries(Object.entries(n.componentProperties ?? {}).map(([k, v]) => [propName(k), v.type === 'INSTANCE_SWAP' ? iconName(v.value) : v.value])), ...(family ? { family } : {}) }
  const defs = Object.fromEntries(Object.entries(n.parent.componentPropertyDefinitions ?? {}).filter(([, d]) => d.type !== 'VARIANT').map(([k, d]) => [propName(k), d.type === 'INSTANCE_SWAP' ? iconName(d.defaultValue) : d.defaultValue]))
  const variant = Object.fromEntries(n.name.split(',').map(x => x.trim().split('=')).filter(x => x.length === 2))
  return { ...defs, ...variant, ...(family ? { family } : {}) }
}
// ภาพแทนรูปข้างในชิ้นงาน (เช่น avatar-image) เป็น image fill ของไฟล์ออกแบบ เก็บ id สั้นไว้ แล้ว export เป็นไฟล์ใน assets/ ตอนท้าย
const sampleImages = new Set()
const imageOf = (n) => { const r = findAll(n, x => x.fills?.some(f => f.type === 'IMAGE' && f.imageRef))[0]?.fills.find(f => f.imageRef).imageRef; if (r) sampleImages.add(r); return r ? r.slice(0, 10) : undefined }
// frame คือกรอบของชิ้นพร้อมป้าย ความกว้างกรอบ (cell) ทำให้ช่องกว้างเท่ากันแบบไฟล์ออกแบบ และกรอบแม่ที่เรียงแนวตั้ง (vertical) ทำให้ตัวอย่างวางเป็นคอลัมน์
// ค่าของแถบเลื่อนจากรูปทรงในไฟล์ออกแบบ ความยาวส่วนที่เติมสี (fill) และช่องก่อนหน้า (space-before) เทียบกับราง (track)
// ค่าต่ำสุดสูงสุดอ่านจากป้าย min max ที่ซ่อนอยู่ในชิ้นงาน แบบเดี่ยวได้ value ตัวเดียว แบบช่วงได้ "ต้น,ปลาย"
function sliderValueOf(n) {
  if (!PAGES[KEY].sliderValue) return {}
  const find = (nm) => { const st = [n]; while (st.length) { const x = st.pop(); if (x.name === nm) return x; st.push(...(x.children ?? [])) } return null }
  const track = find('track'), fill = find('fill')
  if (!track || !fill) return {}
  const before = find('space-before')
  const min = parseFloat(find('min')?.characters ?? '0'), max = parseFloat(find('max')?.characters ?? '100')
  const T = track.absoluteBoundingBox.width, F = fill.absoluteBoundingBox.width, S = before ? before.absoluteBoundingBox.width : 0
  const at = (w) => Math.round(min + (w / T) * (max - min))
  return { min: String(min), max: String(max), value: before ? `${at(S)},${at(S + F)}` : String(at(F)) }
}
// ไอคอนข้างในชิ้นงานที่ไม่ได้เป็นค่าของชุด (เช่น ไอคอนในแท็บ) อ่านชื่อจากชิ้นงานไอคอนในกรอบชื่อ icon
function innerIconOf(n) {
  if (!PAGES[KEY].innerIcon) return {}
  const st = [n]
  while (st.length) { const x = st.pop(); if (x.name === 'icon' && x.type === 'FRAME') { const i = (x.children ?? []).find(c => c.type === 'INSTANCE'); if (i) return { iconName: iconName(i.componentId) } } if (x !== n && x.type === 'INSTANCE') continue; st.push(...(x.children ?? [])) }
  return {}
}
// ชิ้นงานกลุ่ม (เช่น กลุ่มแท็บ) เก็บชิ้นย่อยที่มองเห็นตามลำดับไว้ใน children พร้อมค่าของแต่ละชิ้น
function groupChildrenOf(n) {
  const child = PAGES[KEY].groups?.[setOf(n)]
  if (!child) return {}
  const out = []
  const walk = (x) => { if (x.visible === false) return; if (x !== n && x.type === 'INSTANCE' && setOf(x) === child) { out.push({ ...componentProps(x), ...innerIconOf(x) }); return } for (const c of x.children ?? []) walk(c) }
  walk(n)
  return { children: out }
}
const sampleProps = (n) => ({ ...componentProps(n), ...sliderValueOf(n), ...innerIconOf(n), ...groupChildrenOf(n) })
function componentBlock(n, label, frame) {
  const b = n.absoluteBoundingBox
  // ชิ้นที่ไม่มีกรอบป้าย ดูแนวการเรียงจากกรอบแม่ของชิ้นเอง เช่น toast 5 ชนิดในหัวข้อสถานะของหน้า 19 ที่เรียงเป็นคอลัมน์
  // นับเฉพาะกรอบแม่ที่มีตัวอย่างล้วนตั้งแต่ 2 ชิ้น กรอบ preview ที่ห่อชิ้นเดียว (ช่องในภาพรวมหน้า 21) ไม่ได้บอกแนวการเรียงของแถว
  // เขียน vertical เฉพาะตอนที่เป็นแนวตั้ง หน้าที่ไม่มีกรณีนี้จึงได้ไฟล์เหมือนเดิม
  const sibs = (n.parent?.children ?? []).filter(c => c.visible !== false)
  const own = !frame && n.parent?.layoutMode === 'VERTICAL' && sibs.length >= 2 && sibs.every(isComponentSample) ? { vertical: true } : {}
  return { type: 'component', set: setOf(n), props: sampleProps(n), image: imageOf(n), label, width: Math.round(b.width), height: Math.round(b.height), ...(frame ? { cell: Math.round(frame.absoluteBoundingBox.width), vertical: frame.parent?.layoutMode === 'VERTICAL' } : own) }
}
// ตัวอย่างชั้นบนสุดในกรอบ ไม่ไล่ลงไปในตัวอย่างอีกชั้น เช่นอวาตาร์ข้างในกลุ่ม
const topSamples = (n, acc = []) => { if (n.visible === false) return acc; if (isComponentSample(n)) { acc.push(n); return acc } for (const k of n.children ?? []) { k.parent = n; topSamples(k, acc) } return acc }
// ชุด variant ทั้งชุด เก็บตำแหน่งของแต่ละ variant ในชุด ให้หน้าเอกสารวางเรียงเหมือนไฟล์ออกแบบ
function variantSetBlock(set, caption) {
  const o = set.absoluteBoundingBox
  const items = set.children.filter(c => c.type === 'COMPONENT' && c.visible !== false).map(c => { c.parent = set; const b = c.absoluteBoundingBox; return { props: sampleProps(c), image: imageOf(c), x: Math.round(b.x - o.x), y: Math.round(b.y - o.y), width: Math.round(b.width), height: Math.round(b.height) } })
  return { type: 'variantSet', set: set.name, caption, width: Math.round(o.width), height: Math.round(o.height), items }
}

function extract(doc) {
  const out = { id: doc.id, name: doc.name, title: '', subtitle: '', blocks: [] }
  // หัวข้อ Base component (internal) เก็บชิ้นส่วนทำเอกสาร เช่นป้ายตัวเลขของภาพ grid ไม่ใช่เนื้อหา จึงข้ามจนถึงหัวข้อถัดไป
  let skipping = false
  const sectionStarts = new Set()
  let headParent = null
  const push = (b) => {
    if (b.type === 'h') skipping = /base component/i.test(b.text)
    if (skipping) return
    // แถวสีติดกันรวมเป็นตารางเดียว
    const last = out.blocks[out.blocks.length - 1]
    if (b.type === 'colorRow') {
      if (last?.type === 'colorTable') { last.rows.push(b.row); return }
      out.blocks.push({ type: 'colorTable', rows: [b.row] }); return
    }
    // ภาพเอฟเฟคที่อยู่ติดกันรวมเป็นแถวเดียว
    if (b.type === 'effect') {
      if (last?.type === 'effects' && !!last.items[0].panel === !!b.panel) { last.items.push(b); return }
      out.blocks.push({ type: 'effects', items: [b] }); return
    }
    // กล่องมุมโค้งที่อยู่ติดกันรวมเป็นแถวเดียว ภาพกล่องซ้อนถูกผิดก็เช่นกัน
    if (b.type === 'radius') {
      if (last?.type === 'radii') { last.items.push(b); return }
      out.blocks.push({ type: 'radii', items: [b] }); return
    }
    if (b.type === 'space') {
      if (last?.type === 'spaces') { last.items.push(b); return }
      out.blocks.push({ type: 'spaces', items: [b] }); return
    }
    if (b.type === 'component') {
      if (last?.type === 'components') { last.items.push(b); return }
      out.blocks.push({ type: 'components', vertical: Boolean(b.vertical), items: [b] }); return
    }
    if (b.type === 'logo') {
      if (last?.type === 'logos') { last.items.push(b); return }
      out.blocks.push({ type: 'logos', items: [b] }); return
    }
    if (b.type === 'nested') {
      if (last?.type === 'nestedPair') { last.items.push(b); return }
      out.blocks.push({ type: 'nestedPair', items: [b] }); return
    }
    out.blocks.push(b)
  }
  ;(function walk(n) {
    if (n.visible === false) return
    if (n.type === 'INSTANCE' && /header/i.test(n.name) && !out.title && !isCell(n)) {
      // หัวเอกสาร _document-header อ่านชื่อเรื่องและคำอธิบายใต้ชื่อ
      const t = findAll(n, x => x.type === 'TEXT')
      out.title = t.find(x => fontSize(x) >= 40)?.characters ?? doc.name
      const sub = t.find(x => fontSize(x) < 40)?.characters ?? ''
      out.subtitle = sub === 'Supporting text' ? '' : sub
      return
    }
    if (n.type === 'INSTANCE' && /info-card$/.test(n.name)) {
      const kind = n.name.replace(/-info-card$/, '')
      const t = findAll(n, x => x.type === 'TEXT')
      const title = t.find(x => x.name === 'title')?.characters ?? ''
      const body = t.find(x => x.name === 'body')?.characters ?? ''
      push({ type: 'card', kind, title, body })
      return
    }
    if (n.type === 'FRAME' && n.name === 'row' && n.children?.some(c => c.name === 'hierarchy-color-cell')) {
      const get = (nm) => n.children.find(c => c.name === nm)
      const h = get('hierarchy-color-cell'), l = get('light-color-cell'), d = n.children.find(c => /dark/i.test(c.name)), ds = get('description-color-cell')
      const [no, name] = texts(h)
      const level = (h.componentProperties?.type?.value ?? '').toString() || 'primary'
      const swatch = findAll(l, x => x.name === 'color' && x.boundVariables?.fills)[0]
      const cssVar = cssVarOf(swatch, name)
      // เส้นเชื่อมแนวตั้งเหนือและใต้กล่องชื่อ กับระยะจากวงกลมเลขถึงกล่องชื่อ อ่านจากเซลจริงแล้วแปลงเป็น token ระยะ
      const lineAt = (f) => f && f.visible !== false && f.children?.some(c => c.visible !== false) ? spaceVar(f.paddingLeft ?? 0, `${doc.name} ${name} เส้นเชื่อม`) : null
      const [lineTop, lineBottom] = (h.children ?? []).filter(c => c.name === 'line')
      const hier = { gap: spaceVar(h.children?.find(c => c.name === 'text')?.itemSpacing ?? 0, `${doc.name} ${name} ระยะ`), lineTop: lineAt(lineTop), lineBottom: lineAt(lineBottom) }
      push({ type: 'colorRow', row: { no, name, level, ...hier, light: texts(l).join(' '), dark: d ? texts(d).join(' ') : '', description: ds ? texts(ds).join(' ') : '', cssVar, darkVar: darkVarOf(cssVar) } })
      const row = out.blocks[out.blocks.length - 1].rows.at(-1)
      row.light = primitiveOf(cssVar, false)
      row.dark = primitiveOf(row.darkVar, true)
      const figmaLight = texts(l).join(' '), figmaDark = d ? texts(d).join(' ') : ''
      if (figmaLight !== row.light || figmaDark !== row.dark) stale.push(`${doc.name}: ${name} ไฟล์ออกแบบเขียน ${figmaLight} / ${figmaDark} ตัวแปรจริงคือ ${row.light} / ${row.dark}`)
      return
    }
    if (n.type === 'FRAME' && n.children?.length && n.children.every(c => c.type === 'FRAME' && c.children?.some(isCell)) && n.children.some(c => c.children.some(x => /table-cell$/.test(x.name)))) {
      // ตาราง = เฟรมที่ลูกทุกตัวเป็นแถวของเซล แถวแรกเป็นหัวตาราง
      // เซลที่มีข้อความหลายชิ้นเรียงลงล่าง เช่น ชื่อตัวแปรกับคำว่า Variable ตัวเล็กใต้ชื่อ (ตาราง Color Token) เก็บแยกบรรทัด
      const rows = n.children.map(r => r.children.filter(isCell).map(c => texts(c).join('\n')))
      // ตารางที่ในไฟล์ออกแบบกว้างตามเนื้อหา (HUG) เช่นในเอกสาร Usage Detail ไม่ยืดเต็มหน้า
      push({ type: 'table', head: rows[0], rows: rows.slice(1), ...(n.layoutSizingHorizontal === 'HUG' ? { hug: true } : {}) })
      return
    }
    if (n.type === 'FRAME' && n.name === 'chips' && n.children?.length && n.children.every(c => c.type === 'FRAME' && c.children?.some(x => x.type === 'RECTANGLE' && x.boundVariables?.fills) && c.children.some(x => x.type === 'TEXT'))) {
      // กล่องตัวอย่างสีพร้อมชื่อใต้กล่อง เช่น chips ในเอกสาร Usage Detail สีอ่านจากตัวแปรที่ผูกกับกล่องจริง
      const items = n.children.filter(c => c.visible !== false).map(c => ({ label: c.children.find(x => x.type === 'TEXT').characters.trim(), cssVar: cssVarOf(c.children.find(x => x.type === 'RECTANGLE' && x.boundVariables?.fills), `${doc.name} ${c.name}`) }))
      push({ type: 'chips', items })
      return
    }
    if (n.type === 'FRAME' && n.children?.some(c => c.type === 'INSTANCE' && c.name === 'light-color-cell') && !n.children.some(c => c.name === 'hierarchy-color-cell')) {
      // แถวตัวอย่างสีแบบไม่มีลำดับ เช่น ตัวอย่างจริงของ Interaction States
      const items = n.children.filter(c => c.name === 'light-color-cell').map(c => ({ label: texts(c).join(' '), cssVar: cssVarOf(findAll(c, x => x.name === 'color' && x.boundVariables?.fills)[0], c.id) }))
      push({ type: 'swatches', items })
      return
    }
    if (n.type === 'FRAME' && n.children?.some(c => c.type === 'TEXT' && c.styles?.text) && n.children.some(c => c.type === 'FRAME' && c.name === 'info' && STYLE_NAME.test(texts(c)[0]?.trim() ?? ''))) {
      // ตัวอย่างของ text style หนึ่งตัว ข้อความตัวอย่าง + ชื่อสไตล์ ค่า และที่ใช้ (หน้า Text Roles)
      const sample = n.children.find(c => c.type === 'TEXT').characters
      const [style, meta = '', usage = ''] = texts(n.children.find(c => c.name === 'info'))
      const cls = 'otpds-typography-' + style.trim().replace(/\//g, '-')
      if (!TYPO_CLASSES.has(cls)) badVars.push(`${doc.name}: ${style} เป็นคลาส .${cls} ไม่มีใน typography.css`)
      push({ type: 'specimen', sample, style: style.trim(), className: cls, meta, usage })
      return
    }
    if (n.type === 'FRAME' && n.children?.length === 2 && n.children.every(c => c.type === 'TEXT') && /^[a-z0-9-]+ \d+\/\d+$/.test(n.children[0].characters.trim())) {
      // ขั้นหนึ่งของชุดขนาดพื้นฐาน เช่น "h1 64/94" ตามด้วยข้อความตัวอย่างขนาดนั้น (หน้า Type Scale)
      const [name, spec] = n.children[0].characters.trim().split(' ')
      const sample = n.children[1]
      push({ type: 'scale', name, spec, sample: sample.characters, family: needVar(FAMILY_VAR[sample.style.fontFamily], name), size: needVar(`--otpds-typography-font-size-${name}`, name), lineHeight: needVar(`--otpds-typography-line-height-${name}`, name) })
      return
    }
    if (n.type === 'FRAME' && findAll(n, x => x.type === 'TEXT' && x.characters === 'Aa').length >= 2 && findAll(n, x => x.type === 'TEXT' && fontSize(x) >= 40 && !x.styles?.text).length === 1) {
      // ตระกูลฟอนต์ ชื่อ + ข้อความตัวอย่าง + น้ำหนักที่มี (หน้า Type Scale)
      const all = findAll(n, x => x.type === 'TEXT')
      const big = all.find(x => fontSize(x) >= 40)
      const weights = all.filter(x => x.characters === 'Aa').map(x => ({ label: all[all.indexOf(x) + 1]?.characters ?? '', weight: needVar(WEIGHT_VAR[x.style.fontWeight], big.characters) }))
      const rest = all.filter(x => x !== big && x.characters !== 'Aa' && !weights.some(w => w.label === x.characters)).map(x => x.characters)
      push({ type: 'fontFamily', sample: big.characters, family: needVar(FAMILY_VAR[big.style.fontFamily], big.characters), title: rest[0] ?? '', usage: rest.slice(1).join(' '), weights })
      return
    }
    if (n.type === 'FRAME' && (n.name === 'cell' || (COMPONENT_SETS.size && ['item', 'do', 'dont'].includes(n.name))) && /^[\u2705\u274c]/.test(n.children?.find(c => c.type === 'TEXT')?.characters ?? '')) {
      // คู่ถูกผิดของหน้า Effect ข้อความ + ภาพเอฟเฟคในแถวเดียวกัน หน้าที่มีตัวอย่าง component (เช่น 12 Buttons) ตั้งชื่อกรอบว่า item
      const t = n.children.find(c => c.type === 'TEXT').characters
      const effects = findAll(n, isEffect).map(x => effectBlock(x, doc.name, ''))
      const logos = n.children.filter(isLogo).map(x => logoBlock(x, ''))
      const components = COMPONENT_SETS.size ? topSamples(n).map(x => componentBlock(x, '')) : []
      push({ type: 'card', kind: t.startsWith('\u2705') ? 'do' : 'dont', title: '', body: t.replace(/^[\u2705\u274c]\s*(ถูก|ผิด)?\s*/, ''), effects, logos, ...(components.length ? { components } : {}) })
      return
    }
    if (n.type === 'FRAME' && n.name === 'item' && n.children?.some(isEffect)) {
      // ภาพเอฟเฟคหนึ่งตัวพร้อมคำบรรยายด้านบน
      const label = n.children.find(c => c.type === 'TEXT')?.characters ?? ''
      push(effectBlock(n.children.find(isEffect), doc.name, label))
      return
    }
    if (COMPONENT_SETS.size && n.type === 'FRAME' && n.children?.length > 1 && n.children.every(r => r.type === 'FRAME' && r.name === 'row' && r.children?.every(c => c.type === 'FRAME' && c.name === 'cell')) && findAll(n, isComponentSample).length) {
      // ตารางที่ทำจากกรอบ row กับ cell มีทั้งข้อความและตัวอย่างในเซลล์ เช่น ตารางสถานะของหน้า 14 Toggles แถวแรกเป็นหัวตาราง
      const rows = n.children.map(r => r.children.map(c => { const sm = topSamples(c)[0]; if (sm) { const b = componentBlock(sm, ''); return { set: b.set, props: b.props, image: b.image, width: b.width } } return { text: texts(c).join(' ').trim() } }))
      push({ type: 'sampleTable', head: rows[0].map(c => c.text ?? ''), rows: rows.slice(1) })
      return
    }
    if (COMPONENT_SETS.size) {
      // กรอบที่มีชุด variant พร้อมคำบรรยาย เช่น avatar/image ในเอกสาร Avatar Components
      // กรอบที่มีแค่ชุดกับข้อความคำบรรยาย ถ้ามีกรอบหัวข้อด้วย (เอกสารตระกูลปุ่ม) ปล่อยให้อ่านหัวข้อกับชุดแยกกันตามปกติ
      const set = n.type === 'FRAME' && n.children?.every(c => c.type === 'TEXT' || c.type === 'COMPONENT_SET') && n.children.find(c => c.type === 'COMPONENT_SET' && COMPONENT_SETS.has(c.name))
      if (set) { push(variantSetBlock(set, n.children.filter(c => c.type === 'TEXT').map(c => c.characters.trim()).join(' '))); return }
      if (n.type === 'COMPONENT_SET' && COMPONENT_SETS.has(n.name)) { push(variantSetBlock(n, '')); return }
      // กรอบที่มีแต่ตัวอย่างล้วน (ไม่มีข้อความ) เป็นหนึ่งแถว ไม่รวมกับแถวก่อนหน้า เช่น ตารางสถานะของหน้า 15 ที่แยกแถวตามค่าติ๊ก
      const vis = n.type === 'FRAME' ? (n.children ?? []).filter(c => c.visible !== false) : []
      if (vis.length >= 2 && vis.every(isComponentSample) && n.parent?.children?.filter(c => c.type === 'FRAME' && c.visible !== false && (c.children ?? []).length && c.children.every(isComponentSample)).length >= 2) {
        out.blocks.push({ type: 'components', vertical: false, items: vis.map(c => componentBlock(c, '')) })
        return
      }
      // กลุ่มตัวอย่างหลายชิ้นใต้ป้ายเดียว เช่น ปุ่มตอนพักคู่กับตอนชี้ในเอกสาร Buttons Families เก็บเป็นชิ้นเดียวที่มี group
      if (n.type === 'FRAME' && n.children?.some(c => c.type === 'TEXT')) {
        const others = n.children.filter(c => c.type !== 'TEXT' && c.visible !== false)
        const group = others.length && others.every(c => !findAll(c, x => x.type === 'TEXT' && !findAll(c, isComponentSample).some(sm => findAll(sm, y => y === x).length)).length) ? topSamples(n) : []
        if (group.length >= 2) {
          const b = componentBlock(group[0], n.children.filter(c => c.type === 'TEXT').map(c => c.characters.trim()).join(' '), n)
          push({ ...b, group: group.map(x => { const g = componentBlock(x, ''); return { set: g.set, props: g.props, image: g.image } }) })
          return
        }
      }
      // ชิ้นตัวอย่างพร้อมป้ายในกรอบเดียวกัน หรือชิ้นเดี่ยว
      const sample = n.type === 'FRAME' && n.children?.filter(c => c.visible !== false && isComponentSample(c))
      if (sample?.length === 1 && n.children.some(c => c.type === 'TEXT')) { push(componentBlock(sample[0], n.children.filter(c => c.type === 'TEXT').map(c => c.characters.trim()).join(' '), n)); return }
      // ช่องที่ห่อตัวอย่างไว้ในกรอบ preview อีกชั้นแล้วมีป้ายอยู่ใต้กรอบ เช่น ช่องในหัวข้อ Variants ของภาพรวมหน้า 21 Tags
      const wrapped = n.type === 'FRAME' && n.children?.some(c => c.type === 'TEXT') ? n.children.filter(c => c.visible !== false && c.type !== 'TEXT') : []
      const inner = wrapped.length === 1 && wrapped[0].type === 'FRAME' ? (wrapped[0].children ?? []).filter(c => c.visible !== false) : []
      if (inner.length === 1 && isComponentSample(inner[0])) { push(componentBlock(inner[0], n.children.filter(c => c.type === 'TEXT').map(c => c.characters.trim()).join(' '), n)); return }
      if (isComponentSample(n)) { push(componentBlock(n, '')); return }
    }
    if (isEffect(n)) { push(effectBlock(n, doc.name, '')); return }
    if (isRadiusSample(n)) { push(radiusBlock(n, doc.name)); return }
    // หัวข้อและกริดของกลุ่มที่ไม่เอาข้ามทั้งชุด ส่วนภาพตัวอย่างในเอกสารเหลือแค่คำบรรยาย
    if (n.type === 'FRAME' && n.children?.some(c => c.name === 'grid' && logoOf(c.children?.[0] ?? {}) && isExcludedLogo(logoOf(c.children[0])))) return
    if (n.type === 'FRAME' && logoOf(n) && isExcludedLogo(logoOf(n))) { push({ type: 'logo', file: null, label: n.children.find(c => c.type === 'TEXT').characters.trim(), width: 0, height: 0 }); return }
    if (n.type === 'FRAME' && logoOf(n) && n.children.some(c => c.type === 'TEXT')) {
      // ป้ายชื่ออยู่ใต้ภาพเมื่อในไฟล์ออกแบบชั้นข้อความเรียงหลังชั้นภาพ เช่น Frame Ratios หน้า 10 Frame
      const textAt = n.children.findIndex(c => c.type === 'TEXT')
      const imageAt = n.children.findIndex(c => c === logoOf(n) || c.name === 'box')
      const block = logoBlock(logoOf(n), n.children[textAt].characters.trim(), n)
      push(textAt > imageAt ? { ...block, labelBelow: true } : block)
      return
    }
    if (PAGES[KEY].logos && n.type === 'FRAME' && n.name === 'item' && n.children?.length === 1 && n.children[0].type === 'TEXT') { push({ type: 'logo', file: null, label: n.children[0].characters.trim(), width: 0, height: 0 }); return }
    if (isSpaceRow(n)) { push(spaceBlock(n, doc.name)); return }
    if (n.type === 'FRAME' && n.children?.some(c => c.name === 'outer-box' && c.children?.some(x => x.name === 'inner-box'))) {
      const outer = n.children.find(c => c.name === 'outer-box'), inner = outer.children.find(c => c.name === 'inner-box')
      const [title = '', caption = ''] = n.children.filter(c => c.type === 'TEXT').map(c => c.characters.trim())
      const r = (x) => x.rectangleCornerRadii?.[0] ?? x.cornerRadius ?? 0
      push({ type: 'nested', kind: /wrong/.test(n.name) ? 'dont' : 'do', title, caption, outer: r(outer), inner: r(inner), outerFill: cssVarOf(outer, `${doc.name} outer-box`), innerFill: cssVarOf(inner, `${doc.name} inner-box`) })
      return
    }
    if ((n.type === 'INSTANCE' || n.type === 'COMPONENT') && n.layoutGrids?.some(g => g.pattern === 'COLUMNS')) {
      // ภาพ grid หนึ่งขนาดจอ คอลัมน์ ร่อง และขอบอ่านจาก token ส่วนความกว้างแคนวาสเก็บจากไฟล์ออกแบบ (ผู้ใช้ตัดสิน 2026-11-02
      // เพราะมือถือรุ่น 2026 ออกแบบบนแคนวาส 360 ซึ่งไม่มี token) ตัวเลขกำกับในภาพไม่ใช่เนื้อหา จึงไม่อ่าน
      const m = n.name.match(/^(nation-(?:group|platform)-\d{4})-(.+)$/)
      const prefix = m && GRID_SYSTEM[m[1]] && GRID_DEVICE[m[2]] ? `--otpds-grid-${GRID_SYSTEM[m[1]]}-${GRID_DEVICE[m[2]]}` : null
      if (!prefix) { badVars.push(`${doc.name}: ภาพ grid ${n.name} จับคู่กับชุด token ไม่ได้`); return }
      const col = n.layoutGrids.find(g => g.pattern === 'COLUMNS')
      const canvas = Math.round(n.absoluteBoundingBox.width)
      const token = (k) => CSS_VARS.has(`${prefix}-${k}`) ? `${prefix}-${k}` : null
      // ความสูงแคนวาสเก็บเป็นสัดส่วนกับความกว้าง (หน้าเอกสารใช้ aspect-ratio) ลำดับแถวเส้นวัด column กับ gutter อ่านจากเฟรม Sizing
      const sizing = n.children?.find(c => c.name === 'Sizing')?.children?.map(c => c.name) ?? []
      const columnFirst = sizing.indexOf('Column') > -1 && sizing.indexOf('Column') < sizing.indexOf('Gutter')
      // ชิ้นงานที่วางในกรอบเรียงแถวตัดบรรทัด (Grid Components) เก็บความกว้างกรอบกับระยะห่าง ให้หน้าเอกสารเรียงแถวเหมือนไฟล์ออกแบบแล้วย่อทั้งกลุ่ม
      const wrap = n.parent?.layoutWrap === 'WRAP' ? { width: Math.round(n.parent.absoluteBoundingBox.width), gap: spaceVar(n.parent.itemSpacing ?? 0, `${doc.name} ${n.name}`) } : null
      const b = { type: 'grid', name: n.name, canvas, height: Math.round(n.absoluteBoundingBox.height), ...(wrap ? { wrap } : {}), ...(columnFirst ? { columnFirst } : {}), stretch: col.alignment === 'STRETCH', columns: needVar(`${prefix}-columns`, n.name), gutter: needVar(`${prefix}-gutter`, n.name), margin: needVar(`${prefix}-margin`, n.name), container: token('container'), columnWidth: token('column-width') }
      // เทียบค่าในไฟล์ออกแบบกับ token ถ้าไม่ตรงจดไว้ ไม่หยุด เพราะเป็นงานของคนดูแล token
      const px = (v) => parseFloat(ROOT_VALUES[v])
      const figMargin = col.alignment === 'STRETCH' ? col.offset : (canvas - (col.count * col.sectionSize + (col.count - 1) * col.gutterSize)) / 2
      const pairs = [['columns', col.count, px(b.columns)], ['gutter', col.gutterSize, px(b.gutter)], ['margin', figMargin, px(b.margin)]]
      if (b.columnWidth) pairs.push(['column-width', col.sectionSize, px(b.columnWidth)])
      for (const [k, fig, tok] of pairs) if (fig !== tok) gridMismatch.push(`${doc.name}: ${n.name} ${k} ไฟล์ออกแบบ ${fig} token ${tok}`)
      push(b)
      return
    }
    if (n.type === 'TEXT') {
      const s = n.characters.trim()
      const ramp = s.match(/^(.+?) : color\/([\w-]+)$/)
      if (ramp) {
        // แรมป์สีดิบ ใช้ขั้นจากตัวแปร CSS จริง ไม่ใช่ตัวเลขที่พิมพ์ในไฟล์
        push({ type: 'ramp', label: ramp[1], path: `color/${ramp[2]}`, steps: rampSteps(ramp[2]).map(step => ({ step, cssVar: `--otpds-color-${ramp[2]}-${step}` })) })
        return
      }
      const fs_ = fontSize(n)
      // ชื่อกลุ่มที่อยู่เหนือแถวสเกลระยะห่างเป็นหัวข้อย่อย ไม่ใช่ย่อหน้า
      if (n.parent?.children?.some(isSpaceRow)) { push({ type: 'h3', text: s }); return }
      // ข้อความเล็กกว่า 14 คือป้ายกำกับในภาพตัวอย่าง ไม่ใช่เนื้อหา ยกเว้นย่อหน้าท้ายบล็อกที่เป็นคำอธิบาย 14
      if (fs_ < 14 || /^#[0-9A-F]{6}$/i.test(s) || /^\d+$/.test(s)) return
      if (fs_ >= 24) { push({ type: 'h', text: s }); headParent = n.parent }
      else if (fs_ === 18) push({ type: 'h3', text: s })
      else {
        const last = out.blocks[out.blocks.length - 1]
        // ข้อความ 20px ที่ตามหลังหัวข้อทันทีคือคำอธิบายใต้หัวข้อ
        // ต้องอยู่ในเฟรมเดียวกับหัวข้อ ชื่อกลุ่มขนาด 20 ที่อยู่เฟรมถัดไป เช่น Gray ในหน้า Utility Color ไม่ใช่คำอธิบาย
        if (last?.type === 'h' && n.parent?.type === 'FRAME' && n.parent === headParent && fs_ === 20 && !last.sub) { last.sub = s; return }
        // สีข้อความอ่านจากตัวแปรที่ผูกจริง เก็บเฉพาะที่ไม่ใช่สีเนื้อหาปกติ เช่น supporting-text ในหน้า Interaction States
        const color = cssVarOf(n, `${doc.name} ${s.slice(0, 20)}`)
        // สไตล์ตัวอักษรของย่อหน้าอ่านจาก text style ที่ผูกจริง (เช่น body/sm ในหน้า 06) เก็บเฉพาะที่ไม่ใช่ body/xl ซึ่งเป็นค่าตั้งต้นของหน้าเอกสาร
        const textStyle = STYLE_META[n.styles?.text]?.name?.replace(/\//g, '-')
        // ย่อหน้าหลายชิ้นในเฟรมเดียวกัน (เช่น body ในหน้า 07) ห่างกันตาม itemSpacing ของเฟรม ไม่ใช่ระยะระหว่างบล็อกของหัวข้อ
        const siblings = n.parent?.layoutMode === 'VERTICAL' ? n.parent.children.filter(c => c.type === 'TEXT' && c.visible !== false).length : 0
        const stack = siblings > 1 ? { stack: n.parent.id, stackGap: spaceVar(n.parent.itemSpacing ?? 0, `${doc.name} ${s.slice(0, 20)}`) } : {}
        push({ type: 'p', text: s, ...(color && color !== '--otpds-color-text-general-text' ? { color } : {}), ...(textStyle && textStyle !== 'body-xl' ? { textStyle } : {}), ...stack })
      }
      return
    }
    for (const k of n.children ?? []) {
      k.parent = n
      // ลูกชั้นแรกของเอกสารคือหัวข้อใหญ่ (section ระยะบนล่าง 80) จำตำแหน่งบล็อกแรกของแต่ละหัวข้อ ให้หน้าเอกสารเว้นระยะตามไฟล์ออกแบบ
      if (n === doc) sectionStarts.add(out.blocks.length)
      walk(k)
    }
  })(doc)
  for (const i of sectionStarts) if (out.blocks[i]) out.blocks[i].section = true
  if (!out.title) out.title = doc.name
  return out
}

const file = await api('?depth=2')
const page = file.document.children.find(p => p.name === PAGE)
if (!page) throw new Error(`ไม่พบหน้า "${PAGE}"`)
const frames = page.children.filter(c => c.type === 'FRAME' && !SKIP.has(c.name)).sort((a, b) => a.absoluteBoundingBox.x - b.absoluteBoundingBox.x)
const res = await api(`/nodes?ids=${encodeURIComponent(frames.map(f => f.id).join(','))}`)
for (const f of frames) {
  Object.assign(COMP_META, res.nodes[f.id].components ?? {})
  Object.assign(SET_META, res.nodes[f.id].componentSets ?? {})
  const family = PAGES[KEY].families?.[f.name]
  if (family) findAll(res.nodes[f.id].document, x => x.type === 'COMPONENT_SET').forEach(x => { SET_FAMILY[x.id] = family })
}
// ชื่อ text style ที่ REST ส่งมาพร้อม nodes ใช้แปลงสไตล์ของย่อหน้าเป็นคลาส .otpds-typography-*
const STYLE_META = {}
for (const f of frames) Object.assign(STYLE_META, res.nodes[f.id].styles ?? {})
const documents = frames.map(f => extract(res.nodes[f.id].document))

fs.mkdirSync(path.dirname(OUT), { recursive: true })
if (logoFiles.size) {
  // export ทีละ 20 ตัว ไฟล์ SVG เก็บข้างเอกสาร ใช้แสดงในหน้าเอกสารเท่านั้น สีโลโก้เป็นอัตลักษณ์จึงเป็นค่าดิบโดยตั้งใจ
  const dir = path.join(path.dirname(OUT), 'assets')
  fs.mkdirSync(dir, { recursive: true })
  const entries = [...logoFiles]
  const FORMAT = PAGES[KEY].format ?? 'svg'
  for (let i = 0; i < entries.length; i += 20) {
    const part = entries.slice(i, i + 20)
    let r
    for (let attempt = 0; ; attempt++) {
      r = await fetch(`https://api.figma.com/v1/images/${FILE}?format=${FORMAT}${FORMAT === 'png' ? '&scale=2' : ''}&ids=${encodeURIComponent(part.map(e => e[1]).join(','))}`, { headers: { 'X-Figma-Token': TOKEN } })
      if (r.status !== 429 || attempt >= 6) break
      await sleep(Number(r.headers.get('retry-after')) * 1000 || 20000 * (attempt + 1))
    }
    if (!r.ok) throw new Error(`Figma images ${r.status}: ${(await r.text()).slice(0, 200)}`)
    const { images } = await r.json()
    for (const [file, id] of part) {
      if (!images[id]) throw new Error(`export ${file} ไม่ได้`)
      const body = await fetch(images[id])
      fs.writeFileSync(path.join(dir, `${file}.${FORMAT}`), FORMAT === 'svg' ? await body.text() : Buffer.from(await body.arrayBuffer()))
    }
  }
  // ตัวอย่างที่ตั้งใจยืดผิดสัดส่วน SVG ในเบราว์เซอร์จะรักษาสัดส่วนเอง จึงเก็บความกว้างจริงของไฟล์ไว้ให้หน้าเอกสารยืดด้วย transform
  // PNG ใน <img> ยืดตามความกว้างความสูงที่ตั้งอยู่แล้ว จึงต้องหาความกว้างจริงเฉพาะ SVG
  const natural = (file) => Number(fs.readFileSync(path.join(dir, `${file}.svg`), 'utf8').match(/width="([\d.]+)"/)[1])
  if (FORMAT === 'svg') for (const d of documents) for (const b of d.blocks) for (const it of [...(b.logos ?? []), ...(b.type === 'logos' ? b.items : [])]) if (it.file && Math.abs(natural(it.file) - it.width) > 1) it.natural = natural(it.file)
}
if (sampleImages.size) {
  // ภาพแทนรูปของตัวอย่าง component ดึงจาก image fill ของไฟล์ออกแบบ ชื่อไฟล์คือ id สั้นของภาพ ใช้ในหน้าเอกสารนี้เท่านั้น
  const dir = path.join(path.dirname(OUT), 'assets')
  fs.mkdirSync(dir, { recursive: true })
  const { meta } = await api('/images')
  for (const ref of sampleImages) {
    if (!meta.images[ref]) throw new Error(`ไม่พบภาพ ${ref} ในไฟล์ออกแบบ`)
    fs.writeFileSync(path.join(dir, `${ref.slice(0, 10)}.png`), Buffer.from(await (await fetch(meta.images[ref])).arrayBuffer()))
  }
}
if (missing.size) {
  fs.writeFileSync(MISSING, JSON.stringify([...missing], null, 2) + '\n')
  console.error(`เจอ id ตัวแปรที่ไม่รู้จัก ${missing.size} ตัว เขียนไว้ที่ ${path.relative(ROOT, MISSING)} เติมชื่อใน tokens/figma-variable-ids.json แล้วรันใหม่`)
  process.exit(1)
}
if (fs.existsSync(MISSING)) fs.unlinkSync(MISSING)
if (badVars.length) {
  console.error(`ตัวแปร CSS หาไม่เจอ ${badVars.length} ตัว\n  ` + badVars.slice(0, 30).join('\n  '))
  process.exit(1)
}

const json = {
  _comment: `สร้างโดย scripts/extract-figma-atom-doc.mjs จากหน้า ${PAGE} ในไฟล์ออกแบบ ห้ามแก้มือ แก้ที่ Figma แล้วรัน npm run figma:atom-doc -- ${KEY}`,
  page: PAGE,
  // ป้ายสีในตารางของไฟล์ออกแบบที่ไม่ตรงกับตัวแปรจริง เป็นงานค้างของหน้านั้นใน Figma
  ...(stale.length ? { staleLabels: stale } : {}),
  // ค่า grid ในไฟล์ออกแบบที่ไม่ตรงกับ token
  ...(gridMismatch.length ? { gridMismatch } : {}),
  // ค่าเอฟเฟคในไฟล์ออกแบบที่ไม่ตรงกับ token
  ...(effectMismatch.length ? { effectMismatch } : {}),
  // มุมโค้งในไฟล์ออกแบบที่ไม่ตรงกับ token หรือผูกตัวแปรที่ไม่มีในโค้ด
  ...(radiusMismatch.length ? { radiusMismatch: [...new Set(radiusMismatch)] } : {}),
  // ระยะห่างในไฟล์ออกแบบที่ไม่ตรงกับ token
  ...(spaceMismatch.length ? { spaceMismatch: [...new Set(spaceMismatch)] } : {}),
  documents,
}
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(json, null, 2) + '\n')
const count = (t) => documents.reduce((s, d) => s + d.blocks.filter(b => b.type === t).length, 0)
const rows = documents.reduce((s, d) => s + d.blocks.filter(b => b.type === 'colorTable').reduce((a, b) => a + b.rows.length, 0), 0)
if (gridMismatch.length) console.log(`ค่า grid ไม่ตรงกับ token ${gridMismatch.length} จุด\n  ` + gridMismatch.join('\n  '))
if (effectMismatch.length) console.log(`ค่าเอฟเฟคไม่ตรงกับ token ${effectMismatch.length} จุด\n  ` + effectMismatch.join('\n  '))
if (radiusMismatch.length) { const u = [...new Set(radiusMismatch)]; console.log(`มุมโค้งไม่ตรงกับ token ${u.length} จุด\n  ` + u.join('\n  ')) }
if (spaceMismatch.length) { const u = [...new Set(spaceMismatch)]; console.log(`ระยะห่างไม่ตรงกับ token ${u.length} จุด\n  ` + u.join('\n  ')) }
if (stale.length) console.log(`ป้ายสีในไฟล์ออกแบบไม่ตรงกับตัวแปรจริง ${stale.length} แถว ดู staleLabels ใน ${path.relative(ROOT, OUT)}`)
console.log(`เขียน ${path.relative(ROOT, OUT)} เอกสาร ${documents.length} ใบ แถวสี ${rows} ตาราง ${count('table')} แรมป์ ${count('ramp')} การ์ด ${count('card')} ตัวอย่างสไตล์ ${count('specimen')} ขั้นขนาด ${count('scale')} ตระกูลฟอนต์ ${count('fontFamily')} ภาพ grid ${count('grid')} แถวเอฟเฟค ${count('effects')} ภาพเอฟเฟค ${documents.reduce((a, d) => a + d.blocks.filter(b => b.type === 'effects').reduce((x, b) => x + b.items.length, 0), 0)}`)
