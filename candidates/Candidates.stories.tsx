import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useMemo, useState } from 'react'
import '../tokens/output/css/typography.css'
import { Button } from '../components/Button'
import { LinkButton } from '../components/LinkButton'
import { Tag } from '../components/Tag'
import type { TagFamily } from '../components/Tag'
import { Modal } from '../components/Modal'
import { Icon } from '../components/Icon'

/**
 * ทะเบียน component candidate หน้าเดียวจบ (รื้อใหม่ 2026-12-18 ตามที่ผู้ใช้สั่ง)
 *
 * ของเดิมเป็นตารางเดียวยาว ๆ และแยกเป็นแท็บ Docs กับ story
 * ของใหม่เป็นหน้าเดียว แบ่งตามชั้น Atomic Design ของไฟล์ออกแบบ กดการ์ดเพื่อดูรายละเอียด
 *
 * ⚠️ **หน้านี้ไม่แก้ไฟล์อะไรทั้งสิ้น** หน้า Storybook รันในเบราว์เซอร์ เขียนไฟล์ในเครื่องไม่ได้
 *    ปุ่มรับกับไม่รับบนการ์ดเป็นแค่เครื่องหมายที่ทำไว้ก่อน กดซ้ำตัวเดิมคือล้าง
 *    แถบท้ายหน้าคัดลอกคำสั่งไปคลิปบอร์ด เอาไปวางในแชทให้คนหรือ agent ทำต่อ นั่นคือตอนที่ของจริงเกิด
 *
 *    รอบแรก (2026-12-18) ปุ่มชื่อรับกับไม่รับแต่กดแล้วเด้งกล่องข้อความเฉย ๆ
 *    ผู้ใช้ชี้ 2026-12-22 ว่าปุ่มที่กดแล้วไม่เกิดอะไรขึ้นก็ไม่ควรมี จึงถอดออกหมดก่อน
 *    แล้วใส่กลับเป็นเครื่องหมายคู่กับการคัดลอก ซึ่งปุ่มทุกตัวทำตรงกับที่เขียนไว้
 *
 *    เหตุผลที่ลึกกว่านั้น พอถอดสถานะงานออกไปแล้ว การรับไม่เหลือฟิลด์ไหนให้แก้
 *    รับ = ไปสร้างจริงแล้วลบโฟลเดอร์ ไม่รับ = ลบโฟลเดอร์ ทั้งคู่เป็นงาน ไม่ใช่การกดปุ่ม
 *
 *    เลือกคลิปบอร์ดแทนการดาวน์โหลดไฟล์ เพราะวางในแชทได้เลย ไม่ต้องหาไฟล์แล้วลากเข้า
 *    ทั้งสองทางทำได้จากเบราว์เซอร์ล้วน ไม่ต้องมีเซิร์ฟเวอร์ ต่างจากการเขียนไฟล์ในโปรเจกต์ที่ทำไม่ได้
 *
 * ⚠️ ตัวอย่างของแต่ละ candidate อยู่ที่ candidates/<ชื่อ>/demo.tsx สร้างจาก token --otpds- ล้วน
 *    ตัวที่ size เป็น large จะไม่แสดงตัวอย่างบนการ์ด เพราะล้นการ์ด ให้กดดูเต็มใน Modal แทน
 *
 * กติกาเต็มอยู่ที่ docs/rules/component-candidate.md ฉบับสำหรับ AI อยู่ที่ candidates/AGENTS.md
 */

type Row = {
  id: string
  name: string
  thaiName: string
  requestedBy: string
  exists: string
  stage: string
  page: string
  size: string
  submitted: string
  expires: string
  problem: string
  triedInstead: string
  figma: string
  pr: string
  notes: string
}

// อ่าน candidate.yaml ทุกไฟล์ตอน build ตัวแยกค่าอย่างง่ายแบบเดียวกับ scripts/check-candidates.mjs
const FILES = import.meta.glob('./*/candidate.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const DEMOS = import.meta.glob('./*/demo.tsx', { eager: true }) as Record<string, { default: React.ComponentType }>

const parse = (id: string, raw: string): Row => {
  const row: Record<string, string> = {}
  let key = ''
  let folded = false
  for (const line of raw.split('\n')) {
    if (/^\s*#/.test(line) || line.trim() === '') continue
    const m = line.match(/^([a-zA-Z]+):\s*(.*)$/)
    if (m) {
      key = m[1]
      folded = m[2] === '>-'
      row[key] = folded ? '' : m[2]
    } else if (folded && key) {
      row[key] = (row[key] ? `${row[key]} ` : '') + line.trim()
    }
  }
  const g = (k: string) => row[k] ?? ''
  return {
    id, name: g('name') || id, thaiName: g('thaiName'), requestedBy: g('requestedBy'),
    exists: g('exists'), stage: g('stage'), page: g('page'), size: g('size'),
    submitted: g('submitted'), expires: g('expires'), problem: g('problem'),
    triedInstead: g('triedInstead'), figma: g('figma'), pr: g('pr'), notes: g('notes'),
  }
}

const ROWS: Row[] = Object.entries(FILES)
  .map(([path, raw]) => parse(path.split('/')[1], raw))
  .sort((a, b) => a.name.localeCompare(b.name))

const demoOf = (id: string) => DEMOS[`./${id}/demo.tsx`]?.default

const STAGES = [
  { id: 'atoms', title: 'Atoms', sub: 'Identity', note: 'ชิ้นเล็กที่สุด สี ตัวอักษร ไอคอน ระยะ' },
  { id: 'molecules', title: 'Molecules', sub: 'Element', note: 'ชิ้นที่ประกอบจาก atom ไม่กี่ตัว ใช้ซ้ำได้ทั้งระบบ' },
  { id: 'organisms', title: 'Organisms', sub: 'Component', note: 'ชิ้นใหญ่ที่ประกอบจากหลาย molecule มีพฤติกรรมของตัวเอง' },
  { id: 'template', title: 'Template', sub: 'Composition', note: 'ผังหน้าที่ยังไม่มีเนื้อหาจริง' },
  { id: 'page', title: 'Page', sub: 'Prototype', note: 'หน้าจริงที่ประกอบเสร็จแล้ว' },
]

// ป้ายบอกว่าของแบบนี้มีอยู่แล้วหรือยัง ไม่ใช่สถานะงาน
// ทะเบียนมีแต่ของที่ยังไม่ตัดสิน กดรับคือเข้าระบบเลย กดไม่รับคือลบทิ้ง จึงไม่มีสถานะงานให้เก็บ
// สีบอกว่าต้องดูซ้ำแค่ไหน brand คือช่องว่างจริง yellow คือมีของเดิมแต่เขาไม่ใช้ neutral คือมีให้ใช้อยู่แล้ว
const EXISTS_BADGE: Record<string, { family: TagFamily; text: string; note: string }> = {
  none: { family: 'brand', text: 'ยังไม่มี', note: 'รับเข้าได้เลย' },
  other: { family: 'brand', text: 'มีแล้ว', note: 'โปรเจกต์อื่น' },
  both: { family: 'yellow', text: 'มีแล้ว', note: 'Octopus + โปรเจกต์อื่น' },
  octopus: { family: 'neutral', text: 'มีแล้ว', note: 'Octopus' },
}

type Mark = 'accept' | 'reject' | null

const expired = (r: Row) => r.expires !== '' && new Date(r.expires) < new Date()

// ── ส่วนย่อยของหน้า ────────────────────────────────────────────

const Detail = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div style={{ display: 'flex', gap: 'var(--otpds-size-space-s2-sm)', alignItems: 'flex-start' }}>
    <span style={{
      flex: 'none', width: 120,
      color: 'var(--otpds-color-text-quaternary-default)',
      fontFamily: 'var(--otpds-typography-font-family-label-sm)',
      fontSize: 'var(--otpds-typography-font-size-label-sm)',
    }}>{label}</span>
    <span style={{
      color: 'var(--otpds-color-text-general-heading)',
      fontFamily: 'var(--otpds-typography-font-family-body-sm)',
      fontSize: 'var(--otpds-typography-font-size-body-sm)',
      lineHeight: 'var(--otpds-typography-line-height-body-sm)',
    }}>{children}</span>
  </div>
)

const CandidateCard = ({ row, mark, onMark, onMore }: {
  row: Row; mark: Mark; onMark: (next: Mark) => void; onMore: () => void
}) => {
  const Demo = demoOf(row.id)
  const badge = EXISTS_BADGE[row.exists]
  const big = row.size === 'large'
  const badgeText = expired(row)
    ? 'เลยกำหนด : ต้องตัดสินแล้ว'
    : badge ? `${badge.text} : ${badge.note}` : row.exists
  const badgeFamily: TagFamily = expired(row) ? 'red' : badge ? badge.family : 'neutral'
  return (
    // ตัวการ์ดไม่มีแพดดิ้งและไม่มีแก็บ กล่องตัวอย่างจึงชนขอบการ์ดทั้งบน ซ้าย และขวา
    // overflow hidden ทำให้มุมบนของกล่องตัวอย่างโดนตัดตามรัศมีของการ์ดเอง
    // แพดดิ้งย้ายไปอยู่ที่บล็อกเนื้อหาข้างล่างแทน
    // กดที่ไหนของการ์ดก็เปิดรายละเอียด เหมือนกดปุ่มดูเพิ่มเติม
    <div
      onClick={onMore}
      style={{
        display: 'flex', flexDirection: 'column',
        border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
        borderRadius: 'var(--otpds-card-radius-top-left)',
        background: 'var(--otpds-color-background-general-primary)',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1 ตัวอย่าง component ชนขอบการ์ด ไม่ต้องมีรัศมีของตัวเอง เพราะการ์ดตัดมุมให้แล้ว */}
      <div style={{
        height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--otpds-color-background-general-secondary)',
      }}>
        {big || !Demo ? (
          <span style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--otpds-size-space-s1-sm)',
            color: 'var(--otpds-color-text-quaternary-default)',
          }}>
            <span aria-hidden="true" style={{ width: 32, height: 32, display: 'inline-flex' }}>
              <Icon name="warning" size="100%" />
            </span>
            <span style={{
              fontFamily: 'var(--otpds-typography-font-family-credit)',
              fontSize: 'var(--otpds-typography-font-size-credit)',
              lineHeight: 'var(--otpds-typography-line-height-credit)',
              letterSpacing: 'var(--otpds-typography-letter-space-credit)',
            }}>คอมโพแนนท์มีขนาดใหญ่</span>
          </span>
        ) : (
          <span style={{ transform: 'scale(0.78)', transformOrigin: 'center' }}><Demo /></span>
        )}
      </div>

      {/* 2 เนื้อหา แพดดิ้งกับช่องว่างระหว่างบล็อกอยู่ตรงนี้ ไม่ได้อยู่ที่การ์ด */}
      <div style={{
        display: 'flex', flexDirection: 'column',
        gap: 'var(--otpds-size-space-s2-sm)',
        padding: 'var(--otpds-size-space-s2-sm)',
      }}>

        {/* 2.1 รายละเอียด ชื่ออังกฤษ แท็ก ชื่อไทย ชื่อโปรเจกต์ เรียงบนลงล่าง */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s1-xs)' }}>
          <strong style={{
            color: 'var(--otpds-color-text-general-heading)',
            fontFamily: 'var(--otpds-typography-font-family-label-lg)',
            fontSize: 'var(--otpds-typography-font-size-label-lg)',
          }}>{row.name}</strong>
          {/* แท็กแบบ link ยก padding ไปไว้ที่ title ข้างใน ไม่ใช่ที่ตัวแท็ก
              ข้อความจึงเยื้องเข้ามาจากขอบซ้าย 3px ไม่ตรงกับชื่อและโปรเจกต์ที่ชิดซ้าย
              ถอยกลับด้วย token ตัวเดียวกัน ไม่ใช้เลขดิบ จะได้ขยับตามถ้าค่าใน Figma เปลี่ยน
              ขนาดต้องตรงกับ size ของแท็กด้านล่าง ตอนนี้คือ md */}
          <span style={{ marginLeft: 'calc(var(--otpds-link-tag-title-padding-left-md) * -1)' }}>
            <Tag shape="link" family={badgeFamily} size="md">{badgeText}</Tag>
          </span>
          <span style={{
            color: 'var(--otpds-color-text-general-text)',
            fontFamily: 'var(--otpds-typography-font-family-body-xs)',
            fontSize: 'var(--otpds-typography-font-size-body-xs)',
          }}>{row.thaiName}</span>
          <span style={{
            color: 'var(--otpds-color-text-quaternary-default)',
            fontFamily: 'var(--otpds-typography-font-family-body-xs)',
            fontSize: 'var(--otpds-typography-font-size-body-xs)',
          }}>{row.requestedBy}</span>
        </div>

        {/* 2.2 แถวล่าง เครื่องหมายอยู่ซ้าย ดูเพิ่มเติมอยู่ขวา ตามภาพตัวอย่างของผู้ใช้
             ⚠️ ปุ่มรับกับไม่รับเป็นแค่เครื่องหมายที่ทำไว้ก่อน ไม่ได้แก้ไฟล์อะไรทั้งสิ้น
                กดซ้ำตัวเดิมคือล้างเครื่องหมาย ของจริงเกิดตอนกดคัดลอกคำสั่งที่แถบท้ายหน้า */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--otpds-size-space-s1-lg)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-lg)' }}>
            <Button family="brand" hierarchy={mark === 'accept' ? 'primary' : 'secondary'} size="xs" leftIcon="check"
              onClick={(e) => { e.stopPropagation(); onMark(mark === 'accept' ? null : 'accept') }}
            >รับ</Button>
            <Button family="error" hierarchy={mark === 'reject' ? 'primary' : 'secondary'} size="xs" leftIcon="close"
              onClick={(e) => { e.stopPropagation(); onMark(mark === 'reject' ? null : 'reject') }}
            >ไม่รับ</Button>
          </span>
          <Button family="neutral" hierarchy="secondary" shape="pill" size="xs" rightIcon="arrow-right"
            onClick={(e) => { e.stopPropagation(); onMore() }}
          >
            ดูเพิ่มเติม
          </Button>
        </div>

      </div>
    </div>
  )
}

// ── หน้าเต็ม ──────────────────────────────────────────────────

// คำสั่งที่คัดลอกไปวางในแชทได้เลย เขียนให้คนอ่านรู้เรื่องและ agent ทำตามได้โดยไม่ต้องเดา
const buildCommand = (accepted: Row[], rejected: Row[]) => {
  const line = (r: Row) => `- ${r.name} (${r.thaiName}) ขอโดย ${r.requestedBy} ชั้น ${r.stage} หน้าปลายทาง ${r.page}`
  const parts = [`ผลตัดสิน candidate ของ Octopus เมื่อ ${new Date().toISOString().slice(0, 10)}`]
  if (accepted.length > 0) {
    parts.push('', 'รับ สร้างจริงตามกติกา docs/rules/component-candidate.md ขั้นที่ 1 ถึง 5 แล้วลบโฟลเดอร์ candidate ทิ้ง',
      ...accepted.map(line))
  }
  if (rejected.length > 0) {
    parts.push('', 'ไม่รับ ลบโฟลเดอร์ candidate ทิ้ง บันทึกเหตุผลและตัวที่ใช้แทนไว้ในข้อความ commit',
      ...rejected.map(line))
  }
  return parts.join('\n')
}

const Page = () => {
  const [openId, setOpenId] = useState<string | null>(null)
  const [marks, setMarks] = useState<Record<string, Mark>>({})
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null)
  const openRow = useMemo(() => ROWS.find((r) => r.id === openId) ?? null, [openId])

  const accepted = ROWS.filter((r) => marks[r.id] === 'accept')
  const rejected = ROWS.filter((r) => marks[r.id] === 'reject')
  const marked = accepted.length + rejected.length

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildCommand(accepted, rejected))
      setCopied('ok')
    } catch {
      // คลิปบอร์ดใช้ไม่ได้ถ้าหน้าไม่ได้อยู่บน localhost หรือ https เช่นเปิดไฟล์ build ตรง ๆ ด้วย file://
      setCopied('fail')
    }
    setTimeout(() => setCopied(null), 2500)
  }

  const sections = STAGES
    .map((s) => ({ ...s, rows: ROWS.filter((r) => r.stage === s.id) }))
    .filter((s) => s.rows.length > 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s3-sm)', padding: 'var(--otpds-size-space-s2-md)' }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s1-lg)', maxWidth: 820 }}>
        <h1 style={{
          margin: 0, color: 'var(--otpds-color-text-general-heading)',
          fontFamily: 'var(--otpds-typography-font-family-page-heading-sm)',
          fontSize: 'var(--otpds-typography-font-size-page-heading-sm)',
        }}>ทะเบียน Candidate</h1>
        <p style={{
          margin: 0, color: 'var(--otpds-color-text-general-text)',
          fontFamily: 'var(--otpds-typography-font-family-body-md)',
          fontSize: 'var(--otpds-typography-font-size-body-md)',
          lineHeight: 'var(--otpds-typography-line-height-body-md)',
        }}>
          ของที่โปรเจกต์ย่อยต้องใช้แต่ระบบยังไม่มี แบ่งตามชั้น Atomic Design ของไฟล์ออกแบบ
          กดการ์ดเพื่อดูตัวอย่างเต็มและรายละเอียด
          หน้านี้ดูอย่างเดียว ตัดสินแล้วบอกทีมหรือ agent ให้ไปสร้างจริงหรือลบโฟลเดอร์ทิ้ง
        </p>
      </header>

      {sections.length === 0 ? (
        <p style={{
          margin: 0, color: 'var(--otpds-color-text-general-text)',
          fontFamily: 'var(--otpds-typography-font-family-body-md)',
          fontSize: 'var(--otpds-typography-font-size-body-md)',
        }}>
          ตอนนี้ไม่มีข้อเสนอค้างตัดสิน ทุกตัวที่เคยเสนอมาถูกรับเข้าระบบหรือไม่รับไปแล้ว
          ถ้าโปรเจกต์ย่อยต้องการของที่ระบบยังไม่มี ให้เสนอเข้ามาตามกติกาใน docs/rules/component-candidate.md
        </p>
      ) : null}

      {sections.map((s) => (
        <section key={s.id} style={{
          display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s2-md)',
        }}>
          {/* บนลงล่าง หัวข้อ แล้วกลุ่มการ์ด */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--otpds-size-space-s2-xs)' }}>
            <h2 style={{
              margin: 0, color: 'var(--otpds-color-text-general-heading)',
              fontFamily: 'var(--otpds-typography-font-family-section-heading-sm)',
              fontSize: 'var(--otpds-typography-font-size-section-heading-sm)',
            }}>{s.title}</h2>
            <span style={{
              color: 'var(--otpds-color-text-quaternary-default)',
              fontFamily: 'var(--otpds-typography-font-family-body-sm)',
              fontSize: 'var(--otpds-typography-font-size-body-sm)',
            }}>{s.rows.length} ตัว</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'var(--otpds-size-space-s2-sm)' }}>
            {s.rows.map((r) => (
              <CandidateCard
                key={r.id}
                row={r}
                mark={marks[r.id] ?? null}
                onMark={(next) => setMarks((m) => ({ ...m, [r.id]: next }))}
                onMore={() => setOpenId(r.id)}
              />
            ))}
          </div>
        </section>
      ))}

      {/* แถบส่งออก ติดขอบล่างไว้ จะได้ไม่ต้องเลื่อนกลับลงมาทุกครั้ง มีก็ต่อเมื่อทำเครื่องหมายไว้แล้ว */}
      {marked > 0 ? (
        <div style={{
          position: 'sticky', bottom: 0, zIndex: 1,
          display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s2-sm)', flexWrap: 'wrap',
          background: 'var(--otpds-color-background-general-primary)',
          borderTop: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
          paddingTop: 'var(--otpds-size-space-s2-sm)',
          paddingBottom: 'var(--otpds-size-space-s2-sm)',
        }}>
          <span style={{
            color: 'var(--otpds-color-text-general-text)',
            fontFamily: 'var(--otpds-typography-font-family-body-sm)',
            fontSize: 'var(--otpds-typography-font-size-body-sm)',
          }}>
            รับ {accepted.length} ตัว ไม่รับ {rejected.length} ตัว
          </span>
          <Button family="brand" hierarchy="primary" size="sm" leftIcon="copy" onClick={copy}>
            คัดลอกคำสั่ง
          </Button>
          <LinkButton family="neutral" size="sm" onClick={() => setMarks({})}>ล้างเครื่องหมาย</LinkButton>
          {copied ? (
            <span role="status" style={{
              color: copied === 'ok' ? 'var(--otpds-color-text-general-text)' : 'var(--otpds-color-utility-u-red-600)',
              fontFamily: 'var(--otpds-typography-font-family-body-sm)',
              fontSize: 'var(--otpds-typography-font-size-body-sm)',
            }}>
              {copied === 'ok' ? 'คัดลอกแล้ว วางในแชทได้เลย' : 'คัดลอกไม่สำเร็จ เบราว์เซอร์ไม่ให้สิทธิ์คลิปบอร์ด'}
            </span>
          ) : null}
        </div>
      ) : null}

      {openRow ? (
        <Modal
          open
          size="lg"
          title={`${openRow.thaiName} (${openRow.name})`}
          description={`ขอโดย ${openRow.requestedBy} ชั้น ${openRow.stage} หน้าปลายทาง ${openRow.page}`}
          onClose={() => setOpenId(null)}
          footer={<Button family="neutral" hierarchy="secondary" size="sm" onClick={() => setOpenId(null)}>ปิด</Button>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s2-md)' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--otpds-color-background-general-secondary)',
              borderRadius: 'var(--otpds-card-radius-top-left)',
              padding: 'var(--otpds-size-space-s2-md)', minHeight: 160,
            }}>
              {(() => { const D = demoOf(openRow.id); return D ? <D /> : <span style={{ color: 'var(--otpds-color-text-quaternary-default)' }}>ยังไม่มีตัวอย่าง</span> })()}
            </div>
            <Detail label="มีอยู่แล้วไหม">{EXISTS_BADGE[openRow.exists] ? `${EXISTS_BADGE[openRow.exists].text} : ${EXISTS_BADGE[openRow.exists].note}` : openRow.exists}</Detail>
            <Detail label="ปัญหา">{openRow.problem}</Detail>
            <Detail label="ของเดิมที่ลองแล้ว">{openRow.triedInstead}</Detail>
            <Detail label="ไฟล์ออกแบบ">{openRow.figma}</Detail>
            <Detail label="ส่งเมื่อ">{openRow.submitted} หมดอายุ {openRow.expires}</Detail>
            {openRow.notes ? <Detail label="หมายเหตุ">{openRow.notes}</Detail> : null}
          </div>
        </Modal>
      ) : null}

    </div>
  )
}

// ชื่อเรื่องไม่มีเครื่องหมายทับ และชื่อ story ตรงกับชื่อเรื่อง Storybook จึงแสดงเป็นรายการเดียว ไม่แตกเป็นหมวดย่อย
const meta: Meta = {
  title: 'ทะเบียน Candidate',
  parameters: { layout: 'fullscreen', options: { showPanel: false } },
}
export default meta

export const Registry: StoryObj = {
  name: 'ทะเบียน Candidate',
  render: () => <Page />,
}
