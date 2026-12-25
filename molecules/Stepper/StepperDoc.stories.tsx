import type { Meta, StoryObj } from '@storybook/react-vite'
import { AtomDoc } from '../../foundations/shared/AtomDoc'
import data from './stepper-doc.json'
import { stepperSamples } from './stepperSamples'
import '../../tokens/output/css/typography.css'

// หน้า 28 Stepper ในชั้น Molecules (Element) หนึ่ง story ต่อเอกสารหนึ่งใบ เรียงซ้ายไปขวาเหมือนหน้า 28 ในไฟล์ออกแบบ
// เนื้อหาทั้งหมดมาจาก stepper-doc.json ถ้าไฟล์ออกแบบเปลี่ยน ให้รัน npm run figma:atom-doc -- stepper แล้ว story จะตามเอง
// ตัวอย่างวาดด้วย Stepper จริงผ่าน stepperSamples
// story ของ component เอง (props และตัวอย่างการใช้) อยู่ที่ components/Stepper
const samples = stepperSamples

const meta = {
  title: 'Molecules (Element)/28 Stepper',
  component: AtomDoc,
  args: { data, name: '', samples },
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof AtomDoc>

export default meta
type Story = StoryObj<typeof meta>

// เอกสาร Stepper Component Previews ไม่มีเมนูที่นี่ เพราะซ้ำกับ story ของ component ที่กดแก้ค่าในแผงได้ (ตามหน้า 26)
// ชื่อในเมนูตั้งตรง ๆ ทีละตัว เพราะ Storybook อ่านชื่อ story จากโค้ดแบบไม่รัน ถ้าสร้างผ่านฟังก์ชันจะได้ชื่อตัวแปรแทน
export const Overview: Story = { name: 'ภาพรวม', args: { data, name: '28 Stepper Documentation', samples } }
export const StepperToken: Story = { name: 'Stepper Token', args: { data, name: 'Stepper Token', samples } }
export const StepperUsage: Story = { name: 'Stepper Usage', args: { data, name: 'Stepper Usage', samples } }
export const StepperSpace: Story = { name: 'Stepper Space', args: { data, name: 'Stepper Space', samples } }
