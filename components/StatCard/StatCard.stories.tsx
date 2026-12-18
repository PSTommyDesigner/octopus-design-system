import type { Meta, StoryObj } from '@storybook/react-vite'
import { StatCard } from './StatCard'
import { Preview, Labeled, DoDont, Do, Dont } from '../../.storybook/docs-blocks'

// หน้า Docs จัดกลุ่ม story ตาม parameters.docs.section ดูกติกาที่ .storybook/CustomDocsPage.tsx
// ไฟล์ออกแบบหน้า 31 Stat Card มีชุด stat-card 6 แบบ จากแกน Dot คูณแกน State
const meta: Meta<typeof StatCard> = {
  title: 'Organisms (Component)/31 Stat Card/StatCard Component',
  component: StatCard,
  tags: ['autodocs'],
  args: { label: 'ข่าวที่สร้าง', value: '1,284', unit: 'ข่าว' },
  render: (args) => <div style={{ width: 240 }}><StatCard {...args} /></div>,
  parameters: {
    docs: {
      sectionNotes: {
        ส่วนประกอบ: 'สี่ชิ้น คือจุดสีที่เลือกใส่ได้ ป้ายชื่อ ตัวเลข และหน่วย ป้ายชื่อเป็น dt ส่วนตัวเลขกับหน่วยอยู่ใน dd เดียวกัน',
        ขนาด: 'มีขนาดเดียว ตัดสินไว้เมื่อ 17 ธันวาคม 2569 เพราะสองโปรเจกต์ที่ขอมาใช้ขนาดเดียวกันทั้งคู่ ความกว้างไม่ล็อก กล่องยืดเต็มคอลัมน์ที่หน้าจัดให้',
        สถานะ: 'กล่องธรรมดาไม่มีสถานะ ส่วนกล่องที่ใส่ href จะเป็นลิงก์ มีสถานะ hover และ focus ตามระบบ',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof StatCard>

const controls = (include: string[]) => ({ controls: { include } })
const STAT_CARD = ['label', 'value', 'unit', 'series', 'href', 'linkLabel']

export const Default: Story = { name: 'Stat-card', parameters: controls(STAT_CARD) }

// ── ส่วนประกอบ ───────────────────────────────────────────────
export const Parts: Story = {
  tags: ['!dev'],
  name: 'สี่ส่วนของกล่อง',
  parameters: { docs: { section: 'ส่วนประกอบ', description: { story: 'จุดสีใส่เมื่อมีกราฟในหน้าเดียวกัน หน่วยใส่เมื่อตัวเลขมีหน่วย ที่เหลือคือป้ายชื่อกับตัวเลขซึ่งต้องมีเสมอ' } } },
  render: () => (
    <Preview>
      <Labeled label="ครบสี่ส่วน"><div style={{ width: 240 }}><StatCard label="ข่าวที่สร้าง" value="1,284" unit="ข่าว" series={1} /></div></Labeled>
      <Labeled label="ไม่มีจุดสี"><div style={{ width: 240 }}><StatCard label="ข่าวที่สร้าง" value="1,284" unit="ข่าว" /></div></Labeled>
      <Labeled label="ไม่มีหน่วย"><div style={{ width: 240 }}><StatCard label="แอปที่ขึ้นแล้ว" value="12" /></div></Labeled>
    </Preview>
  ),
}

// ── ชุด ─────────────────────────────────────────────────────
export const SeriesColors: Story = {
  tags: ['!dev'],
  name: 'สีชุดข้อมูลทั้งหกสี',
  parameters: { docs: { section: 'ชุด', description: { story: 'สีจุดมาจาก chart/color/series-1 ถึง series-6 ซึ่งเป็นชุดเดียวกับที่กราฟใช้ ลำดับต้องตรงกับลำดับชุดข้อมูลในกราฟ ชุดที่สองเป็นสีแบรนด์อ่อนจึงมีขอบในตัว' } } },
  render: () => (
    <Preview>
      {([1, 2, 3, 4, 5, 6] as const).map((s) => (
        <Labeled key={s} label={`series ${s}`}>
          <div style={{ width: 200 }}><StatCard label={`ชุดข้อมูลที่ ${s}`} value="1,284" unit="ครั้ง" series={s} /></div>
        </Labeled>
      ))}
    </Preview>
  ),
}

// ── สถานะ ───────────────────────────────────────────────────
export const Clickable: Story = {
  tags: ['!dev'],
  name: 'แบบกดได้',
  parameters: { docs: { section: 'สถานะ', description: { story: 'ใส่ href แล้วกล่องจะเป็นลิงก์ที่เข้าถึงด้วยแป้นพิมพ์ได้จริง ชี้แล้วเปลี่ยนสีพื้นกับสีเส้นขอบ ไม่ขยับขนาด กด Tab แล้วเห็นวงโฟกัสของระบบ ไม่มี onClick เพราะ dl อยู่ใน button ไม่ได้ตามข้อกำหนดของ HTML' } } },
  render: () => (
    <Preview>
      <Labeled label="ลิงก์ ชี้และโฟกัสได้">
        <div style={{ width: 240 }}><StatCard label="ข่าวที่สร้าง" value="1,284" unit="ข่าว" series={1} href="#stat-card-demo" linkLabel="ดูรายงานข่าวที่สร้างทั้งหมด" /></div>
      </Labeled>
      <Labeled label="กดไม่ได้">
        <div style={{ width: 240 }}><StatCard label="ข่าวที่สร้าง" value="1,284" unit="ข่าว" series={1} /></div>
      </Labeled>
    </Preview>
  ),
}

// ── ควรและไม่ควร ─────────────────────────────────────────────
export const Guidance: Story = {
  tags: ['!dev'],
  name: 'ควรและไม่ควร',
  parameters: { docs: { section: 'ควรและไม่ควร' } },
  render: () => (
    <DoDont>
      <Do text="ใช้สีชุดข้อมูลเดียวกับกราฟ และตั้งป้ายชื่อให้ตรงกับ legend">
        <div style={{ width: 220 }}><StatCard label="ยอดวิว" value="86,420" unit="ครั้ง" series={1} /></div>
      </Do>
      <Dont text="อย่าใช้จุดสีเป็นทางเดียวในการโยงกล่องกับเส้นในกราฟ คนตาบอดสีแยกไม่ได้">
        <div style={{ width: 220 }}><StatCard label="ชุดที่ 1" value="86,420" unit="ครั้ง" series={1} /></div>
      </Dont>
    </DoDont>
  ),
}
