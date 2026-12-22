import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useMemo, useState } from 'react'
import '../tokens/output/css/typography.css'
import { Button } from '../components/Button'
import { LinkButton } from '../components/LinkButton'
import { Checkbox } from '../components/Checkbox'
import { Tag } from '../components/Tag'
import type { TagFamily } from '../components/Tag'
import { Modal } from '../components/Modal'
import { Icon } from '../components/Icon'

/**
 * ทะเบียน component candidate หน้าเดียวจบ (รื้อใหม่ 2026-12-18 ตามที่ผู้ใช้สั่ง)
 *
 * ของเดิมเป็นตารางเดียวยาว ๆ และแยกเป็นแท็บ Docs กับ story
 * ของใหม่เป็นหน้าเดียว แบ่งเป็นการ์ด Section ตามชั้น Atomic Design ของไฟล์ออกแบบ
 * หัวข้ออยู่ซ้าย การ์ด component อยู่ขวา กดการ์ดเพื่อเลือก กดปุ่มเพิ่มเติมเพื่อดูตัวอย่างเต็มกับรายละเอียด
 *
 * ⚠️ หน้า Storybook เขียนไฟล์ candidate.yaml เองไม่ได้ ปุ่มรับและไม่รับจึงสรุปผลให้คัดลอก
 *    แล้วเอาไปให้คนหรือ agent แก้ไฟล์จริงต่อ ไม่ใช่ปุ่มที่เปลี่ยนสถานะเองเงียบ ๆ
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

const CandidateCard = ({ row, picked, onPick, onMore, onVerdict }: {
  row: Row; picked: boolean; onPick: () => void; onMore: () => void
  onVerdict: (verdict: 'accept' | 'reject') => void
}) => {
  const Demo = demoOf(row.id)
  const badge = EXISTS_BADGE[row.exists]
  const big = row.size === 'large'
  const badgeText = expired(row)
    ? 'เลยกำหนด : ต้องตัดสินแล้ว'
    : badge ? `${badge.text} : ${badge.note}` : row.exists
  const badgeFamily: TagFamily = expired(row) ? 'red' : badge ? badge.family : 'neutral'
  return (
    // แพดดิ้งอยู่ที่การ์ดที่เดียว ของข้างในไม่มีแพดดิ้งของตัวเอง
    // กดที่ไหนของการ์ดก็เลือกได้ ตัวบอกว่าเลือกอยู่คือช่องติ๊กอย่างเดียว พื้นหลังกับเส้นขอบไม่เปลี่ยน
    // ⚠️ ช่องติ๊กคือตัวควบคุมจริง การกดที่การ์ดเป็นแค่ทางลัดของเมาส์
    //    ช่องติ๊กจึงไม่ต้องมี onChange ของตัวเอง เพราะทั้งการกดด้วยเมาส์และการเคาะเว้นวรรค
    //    ยิงเหตุการณ์ click ที่ลอยขึ้นมาถึงการ์ดอยู่แล้ว ถ้าใส่ทั้งสองที่จะสลับสองรอบแล้วกลับค่าเดิม
    <div
      onClick={onPick}
      style={{
        display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s1-lg)',
        border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
        borderRadius: 'var(--otpds-card-radius-top-left)',
        background: 'var(--otpds-color-background-general-primary)',
        padding: 'var(--otpds-size-space-s2-sm)',
        cursor: 'pointer',
      }}
    >
      {/* 1 ตัวอย่าง component ช่องติ๊กวางทับมุมซ้ายบน */}
      <div style={{
        position: 'relative',
        height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 'var(--otpds-card-radius-top-left)',
        background: 'var(--otpds-color-background-general-secondary)',
        overflow: 'hidden',
      }}>
        <span style={{ position: 'absolute', top: 'var(--otpds-size-space-s1-lg)', left: 'var(--otpds-size-space-s1-lg)' }}>
          <Checkbox size="md" checked={picked} onChange={() => {}} aria-label={`เลือก ${row.name}`} />
        </span>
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

      {/* 2 รายละเอียด ชื่ออังกฤษ แท็ก ชื่อไทย ชื่อโปรเจกต์ เรียงบนลงล่าง */}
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

      {/* 3 แถวล่าง ตัดสินอยู่ซ้าย ดูเพิ่มเติมอยู่ขวา */}
      {/*   ทุกตัวในทะเบียนยังไม่ตัดสิน จึงมีปุ่มรับไม่รับทุกการ์ด */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 'var(--otpds-size-space-s1-lg)',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-lg)' }}>
          <Button family="brand" hierarchy="primary" size="xs" leftIcon="check"
            onClick={(e) => { e.stopPropagation(); onVerdict('accept') }}
          >รับ</Button>
          <Button family="error" hierarchy="secondary" size="xs" leftIcon="close"
            onClick={(e) => { e.stopPropagation(); onVerdict('reject') }}
          >ไม่รับ</Button>
        </span>
        <Button family="neutral" hierarchy="secondary" shape="pill" size="xs" rightIcon="arrow-right"
          onClick={(e) => { e.stopPropagation(); onMore() }}
        >
          ดูเพิ่มเติม
        </Button>
      </div>
    </div>
  )
}

// ── หน้าเต็ม ──────────────────────────────────────────────────

const Page = () => {
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [openId, setOpenId] = useState<string | null>(null)
  const [summary, setSummary] = useState<{ title: string; text: string } | null>(null)

  const toggle = (id: string) => setPicked((p) => ({ ...p, [id]: !p[id] }))
  const openRow = useMemo(() => ROWS.find((r) => r.id === openId) ?? null, [openId])

  const sections = STAGES
    .map((s) => ({ ...s, rows: ROWS.filter((r) => r.stage === s.id) }))
    .filter((s) => s.rows.length > 0)

  const makeSummary = (rows: Row[], verdict: 'accept' | 'reject') => {
    const head = verdict === 'accept'
      ? 'รับเข้า Octopus ตามกติกา docs/rules/component-candidate.md ขั้นที่ 1 ถึง 5'
      : 'ไม่รับ ให้ลบโฟลเดอร์ทิ้ง ถ้าโปรเจกต์ต้นทางถามหา ให้ชี้ไปที่ของเดิมที่ทำงานเดียวกัน หรือยกมาพิจารณาใหม่พร้อมกันรอบหน้า'
    const lines = rows.map((r) => `- ${r.name} (${r.thaiName}) ขอโดย ${r.requestedBy} ชั้น ${r.stage} หน้าปลายทาง ${r.page}`)
    return `${head}\n\n${lines.join('\n')}\n\nรวม ${rows.length} ตัว`
  }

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
          กดการ์ดเพื่อเลือก กดปุ่มเพิ่มเติมเพื่อดูตัวอย่างเต็มกับรายละเอียด
          ปุ่มท้ายหมวดจะสรุปผลให้คัดลอกไปแก้ไฟล์จริง เพราะหน้านี้เขียนไฟล์เองไม่ได้
        </p>
      </header>

      {sections.map((s) => {
        const openRows = s.rows
        const chosen = s.rows.filter((r) => picked[r.id])
        const allPicked = openRows.length > 0 && openRows.every((r) => picked[r.id])
        return (
          <section key={s.id} style={{
            display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s2-md)',
          }}>
            {/* บนลงล่าง หัวข้อ กลุ่มการ์ด แล้วกลุ่มปุ่ม */}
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
                  picked={!!picked[r.id]}
                  onPick={() => toggle(r.id)}
                  onMore={() => setOpenId(r.id)}
                  onVerdict={(verdict) => setSummary({
                    title: verdict === 'accept' ? `รับเข้า Octopus ${r.thaiName}` : `ไม่รับ ${r.thaiName}`,
                    text: makeSummary([r], verdict),
                  })}
                />
              ))}
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s2-sm)', flexWrap: 'wrap',
            }}>
              <Button
                family="error" hierarchy="secondary" size="sm"
                disabled={openRows.length === 0}
                onClick={() => setSummary({ title: `ไม่รับทั้งหมวด ${s.title}`, text: makeSummary(openRows, 'reject') })}
              >ไม่รับทั้งหมด</Button>

              {chosen.length > 0 ? (
                <Button
                  family="brand" hierarchy="primary" size="sm"
                  onClick={() => setSummary({ title: `รับเข้า Octopus ${chosen.length} ตัว`, text: makeSummary(chosen, 'accept') })}
                >รับทั้งหมดที่เลือก</Button>
              ) : null}

              <Checkbox
                size="sm"
                label="เลือกทั้งหมด"
                checked={allPicked}
                disabled={openRows.length === 0}
                onChange={() => setPicked((p) => {
                  const next = { ...p }
                  for (const r of openRows) next[r.id] = !allPicked
                  return next
                })}
              />

              <LinkButton
                family="neutral" size="sm"
                onClick={() => setPicked((p) => {
                  const next = { ...p }
                  for (const r of s.rows) delete next[r.id]
                  return next
                })}
              >ล้างการเลือก</LinkButton>
            </div>
          </section>
        )
      })}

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

      {summary ? (
        <Modal
          open
          size="md"
          title={summary.title}
          description="หน้านี้เขียนไฟล์ candidate.yaml เองไม่ได้ คัดลอกข้อความนี้ไปให้คนหรือ agent แก้ไฟล์จริงต่อ"
          onClose={() => setSummary(null)}
          footer={<Button family="neutral" hierarchy="secondary" size="sm" onClick={() => setSummary(null)}>ปิด</Button>}
        >
          <pre style={{
            margin: 0, whiteSpace: 'pre-wrap',
            background: 'var(--otpds-color-background-general-secondary)',
            borderRadius: 'var(--otpds-card-radius-top-left)',
            padding: 'var(--otpds-size-space-s2-sm)',
            color: 'var(--otpds-color-text-general-heading)',
            fontFamily: 'var(--otpds-typography-font-family-body-sm)',
            fontSize: 'var(--otpds-typography-font-size-body-sm)',
          }}>{summary.text}</pre>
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
