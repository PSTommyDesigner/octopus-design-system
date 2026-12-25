import type { Meta, StoryObj } from '@storybook/react-vite'
import { AtomDoc } from '../../foundations/shared/AtomDoc'
import data from './breadcrumb-doc.json'
import { breadcrumbSamples } from './breadcrumbSamples'
import '../../tokens/output/css/typography.css'

// หน้า 27 Breadcrumb ในชั้น Molecules (Element) หนึ่ง story ต่อเอกสารหนึ่งใบ เรียงซ้ายไปขวาเหมือนหน้า 27 ในไฟล์ออกแบบ
// เนื้อหาทั้งหมดมาจาก breadcrumb-doc.json ถ้าไฟล์ออกแบบเปลี่ยน ให้รัน npm run figma:atom-doc -- breadcrumb แล้ว story จะตามเอง
// ตัวอย่างวาดด้วย Breadcrumb จริงผ่าน breadcrumbSamples
// story ของ component เอง (props และตัวอย่างการใช้) อยู่ที่ components/Breadcrumb
const samples = breadcrumbSamples

const meta = {
  title: 'Molecules (Element)/27 Breadcrumb',
  component: AtomDoc,
  args: { data, name: '', samples },
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof AtomDoc>

export default meta
type Story = StoryObj<typeof meta>

// เอกสาร Breadcrumb Component Previews ไม่มีเมนูที่นี่ เพราะซ้ำกับ story ของ component ที่กดแก้ค่าในแผงได้ (ตามหน้า 26)
// ชื่อในเมนูตั้งตรง ๆ ทีละตัว เพราะ Storybook อ่านชื่อ story จากโค้ดแบบไม่รัน ถ้าสร้างผ่านฟังก์ชันจะได้ชื่อตัวแปรแทน
export const Overview: Story = { name: 'ภาพรวม', args: { data, name: '27 Breadcrumb Documentation', samples } }
export const BreadcrumbToken: Story = { name: 'Breadcrumb Token', args: { data, name: 'Breadcrumb Token', samples } }
export const BreadcrumbUsage: Story = { name: 'Breadcrumb Usage', args: { data, name: 'Breadcrumb Usage', samples } }
export const BreadcrumbSpace: Story = { name: 'Breadcrumb Space', args: { data, name: 'Breadcrumb Space', samples } }
