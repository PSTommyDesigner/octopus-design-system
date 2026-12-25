import { STORY_RENDERED } from 'storybook/internal/core-events'
import { addons, type API } from 'storybook/manager-api'
import { create } from 'storybook/theming/create'

// หน้าที่แผงด้านขวาไม่ได้คุม component ไม่ต้องมีแผง (ผู้ใช้สั่ง 2026-11-02)
// หน้า Atoms เป็นเอกสาร ยกเว้นหน้า 02 Icon ที่เป็น component จริง ส่วนหน้า prototype เป็นหน้าจอเต็ม
// story ในรายการนี้เขียนค่าตายตัว ไม่รับค่าจากแผง ถ้าแก้ให้รับค่าได้แล้วให้เอาออกจากรายการ
const FIXED_STORIES = new Set([
  'molecules-element-16-radio-radio-component--group',
  'organisms-component-30-modal-modal-component--without-header',
  'organisms-component-30-modal-modal-component--confirm',
  'organisms-component-30-modal-modal-component--toast-over-modal',
])

// หน้าเอกสารชั้น Molecules (โฟลเดอร์ molecules/ เช่น 10 Frame) เป็นเอกสารเหมือนหน้า Atoms จึงไม่มีแผง (ผู้ใช้สั่ง 2026-11-05)
// แยกด้วยที่อยู่ไฟล์ เพราะชื่อ story ของหน้าเอกสารกับของ component (components/) ขึ้นต้นเหมือนกัน
const isMoleculeDocPage = (importPath = '') => importPath.startsWith('./molecules/')

const hasNoComponentExample = (storyId = '', importPath = '') =>
  FIXED_STORIES.has(storyId) ||
  storyId.startsWith('page-prototype-') ||
  isMoleculeDocPage(importPath) ||
  (storyId.startsWith('atoms-identity-') && !storyId.startsWith('atoms-identity-02-icon-'))

// โลโก้มุมซ้ายบนเป็นมาร์ก Octopus ทรงจัตุรัส 40 คูณ 40 (ผู้ใช้ส่งไฟล์ให้ 2026-12-15 ตอนเปลี่ยนชื่อระบบ)
// ของเดิมคือโลโก้บริษัท nation-group-fixed-height จาก Figma โหนด 4650:14104 ซึ่งไม่ใช่โลโก้ของระบบเอง
// ธีมยังเป็นสีสว่างของ Storybook เปลี่ยนแค่โลโก้ ชื่อ และลิงก์ คลิกโลโก้แล้วกลับหน้าแรก
//
// ⚠️ ห้ามตั้ง brandImage ที่นี่ ถ้าตั้งมันจะทับ brandTitle แล้วชื่อระบบจะหายไป เหลือแต่รูป
//    (โค้ดของ Storybook คือ image: brandImage || (brandTitle ? null : undefined))
//    จึงใส่ทั้งมาร์กและชื่อไว้ใน brandTitle ซึ่งรับ HTML ได้ ชื่อเป็นข้อความจริง คัดลอกและอ่านด้วย
//    โปรแกรมอ่านหน้าจอได้ ไม่ใช่ตัวอักษรที่แปลงเป็นเส้นในรูป ฟอนต์ Prompt โหลดที่ manager-head.html
//    ถ้าวันหนึ่งมีโลโก้ชนิดเต็มความสูงจากหน้า 08 Logo ค่อยเปลี่ยนมาใช้ brandImage ไฟล์เดียวแทนได้
//
// ⚠️ ห้าม import ไฟล์โลโก้เข้ามาใส่ใน src ตรง ๆ Vite ฝังไฟล์ที่เล็กกว่า 4 KB เป็น data URI
//    โดยไม่เข้ารหัสเครื่องหมายคำพูด ค่าของ src จะจบกลางทางที่ " ตัวแรกใน SVG แล้วส่วนที่เหลือ
//    หลุดออกมาเป็นตัวหนังสือบนหน้าจอ (เจอ 2026-12-15) จึงวางไฟล์ไว้ใน public/ ซึ่ง staticDirs
//    เสิร์ฟเป็นไฟล์จริง แล้วอ้างด้วย path ธรรมดา
// ชื่อเป็นสองบรรทัด Octopus ตัวใหญ่ แล้ว Design System ตัวเล็กอยู่ใต้ (ผู้ใช้สั่ง 2026-12-15)
// สีของทั้งสองบรรทัดดึงจากธีมของ Storybook ตรง ๆ ไม่เขียนรหัสสีดิบลงไป
// สร้างธีมฐานขึ้นมาก่อนเพื่ออ่านค่าสี แล้วค่อยสร้างธีมจริงที่มี brandTitle อยู่ข้างใน
// ถ้าวันหนึ่งเปลี่ยน base เป็น dark สีสองบรรทัดนี้จะตามไปเอง
const baseTheme = create({ base: 'light' })
const brandMark = '<img src="./octopus-logo-1-1.svg" alt="" width="28" height="28" style="display:block;flex:none" />'
const brandName =
  '<span style="display:flex;flex-direction:column;line-height:1.15;font-family:Prompt,system-ui,sans-serif;white-space:nowrap">' +
  `<span style="font-weight:600;font-size:16px;color:${baseTheme.textColor}">Octopus</span>` +
  `<span style="font-weight:500;font-size:10px;letter-spacing:0.04em;color:${baseTheme.textMutedColor}">Design System</span>` +
  '</span>'

const theme = create({
  base: 'light',
  brandTitle: '<span style="display:inline-flex;align-items:center;gap:8px">' + brandMark + brandName + '</span>',
  brandUrl: './',
  brandTarget: '_self',
})

addons.setConfig({
  theme,
  // แผงอยู่ด้านขวาเป็นค่าเริ่มต้น (ผู้ใช้สั่ง 2026-12-24)
  // แทนคำสั่งเดิม 2026-11-02 ที่ให้แผงอยู่ด้านล่างแล้วสูงจนชิดตัวอย่าง
  // โค้ด fitPanel ข้างล่างยังอยู่ เผื่อสลับกลับไปด้านล่างเอง และมันข้ามการทำงานเองเมื่อแผงอยู่ด้านขวา
  panelPosition: 'right',
  layoutCustomisations: {
    showPanel: (state, defaultValue) => {
      const entry = state.index?.[state.storyId]
      const importPath = entry && 'importPath' in entry ? entry.importPath : ''
      return hasNoComponentExample(state.storyId, importPath) ? false : defaultValue
    },
  },
})

// แผงด้านล่างสูงจนขอบบนชิดตัวอย่าง component (ผู้ใช้สั่ง 2026-11-02) ตัวอย่างแต่ละหน้าสูงไม่เท่ากัน
// จึงวัดจากเนื้อหาจริงใน iframe ทุกครั้งที่เปิดหน้า และวัดซ้ำเมื่อตัวอย่างเปลี่ยนขนาด เช่นปรับ size ในแผง
// ⚠️ วัดจากขอบบนถึงขอบล่างของเนื้อหา ไม่ใช้ขอบล่างอย่างเดียว เพราะ story แบบจัดกึ่งกลางขยับตามความสูงของ iframe
// MIN_PANEL_HEIGHT กันแผงเตี้ยจนใช้ไม่ได้ตอนตัวอย่างสูงมาก เช่น Table หรือ Modal ที่ลอยเต็มพื้นที่
const MIN_PANEL_HEIGHT = 240

// วัดจาก #storybook-root ไม่ไล่ทุกชิ้นใน body เพราะชิ้นที่ซ่อนอยู่ เช่นตารางสำรองของ BarChart ทำให้ได้ค่าสูงเกินจริง
// รายการเมนูที่เปิดอยู่ลอยออกนอกกรอบ จึงนับเพิ่มเฉพาะชิ้นเหล่านี้
const FLOATING = '[role="listbox"], [role="menu"], [role="tooltip"]'

const contentHeight = (doc: Document) => {
  const root = doc.querySelector('#storybook-root')
  const style = doc.defaultView?.getComputedStyle(doc.body)
  if (!root) return 0
  const rects = [root, ...doc.querySelectorAll(FLOATING)].map((el) => el.getBoundingClientRect()).filter((rect) => rect.height > 0)
  if (!rects.length) return 0
  const top = Math.min(...rects.map((rect) => rect.top))
  const bottom = Math.max(...rects.map((rect) => rect.bottom))
  return bottom - top + parseFloat(style?.paddingTop ?? '0') + parseFloat(style?.paddingBottom ?? '0')
}

const fitPanel = (api: API) => {
  const iframe = document.querySelector<HTMLIFrameElement>('#storybook-preview-iframe')
  const panel = document.querySelector('#storybook-panel-root')
  const doc = iframe?.contentDocument
  if (!iframe || !panel || !doc?.body) return
  // แผงด้านขวาสูงเต็มจอ ขอบบนอยู่ที่ 0 ถ้าผู้ใช้สลับไปด้านขวาเองไม่ต้องปรับ
  if (panel.getBoundingClientRect().top < 1 || !api.getShowPanelWithCustomisations(true)) return
  const space = window.innerHeight - iframe.getBoundingClientRect().top
  const height = doc.querySelector('dialog[open], [role="dialog"], [aria-modal="true"]')
    ? MIN_PANEL_HEIGHT
    : Math.max(MIN_PANEL_HEIGHT, Math.ceil(space - contentHeight(doc)))
  if (Math.abs(height - panel.getBoundingClientRect().height) > 1) api.setSizes({ bottomPanelHeight: height })
}

addons.register('otpds/fit-panel', (api) => {
  let observer: ResizeObserver | undefined
  let mutations: MutationObserver | undefined
  const timers: number[] = []
  // ใช้ setTimeout ไม่ใช้ requestAnimationFrame เพราะ rAF หยุดเมื่อหน้าต่างไม่ได้แสดงผล
  // วัดซ้ำตามหลังด้วย เพราะแผงกับฟอนต์ใน iframe พร้อมช้ากว่าเหตุการณ์ STORY_RENDERED ตอนโหลดหน้าครั้งแรก
  const fitSoon = () => {
    timers.splice(0).forEach(window.clearTimeout)
    for (const delay of [0, 150, 500, 1200]) timers.push(window.setTimeout(() => fitPanel(api), delay))
  }
  api.on(STORY_RENDERED, () => {
    const win = document.querySelector<HTMLIFrameElement>('#storybook-preview-iframe')?.contentWindow as (Window & typeof globalThis) | null | undefined
    const root = win?.document.querySelector('#storybook-root')
    observer?.disconnect()
    mutations?.disconnect()
    if (win && root) {
      observer = new win.ResizeObserver(() => fitPanel(api))
      observer.observe(root)
      // Modal กับเมนูเปิดโดยไม่เปลี่ยนขนาดของ root จึงดูการเปิดปิดแยกต่างหาก
      mutations = new win.MutationObserver(() => fitPanel(api))
      mutations.observe(win.document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'aria-expanded'] })
    }
    fitSoon()
  })
})
