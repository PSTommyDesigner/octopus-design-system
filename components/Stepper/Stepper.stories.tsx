// ไฟล์ออกแบบหน้า 28 Stepper มีชุด _stepper-phase (ชิ้นส่วนฐาน 12 แบบ) กับ stepper (แถวสำเร็จสี่ Phase)
// ข้อมูลตัวอย่างยกมาจากภาพสองรูปที่ผู้ใช้ส่งมา ซึ่งเป็นหน้ารายละเอียดแอปของ ATS
//
// story เดียวพอ ไม่แยก story ตามสถานะ (ผู้ใช้สั่ง 2026-12-24)
// เพราะสถานะของ Stepper คือค่าที่เปลี่ยนได้ ไม่ใช่ตัวอย่างคนละชุด
// คนดูจึงควรลากแถบในแผงด้านขวาเพื่อไล่ดูทุกสถานะในที่เดียว ไม่ใช่กดสลับหน้าไปมา
import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import '../../tokens/output/css/typography.css';
import { Stepper, type StepperPhase } from './Stepper';

// ในแผงควบคุมไม่ให้แก้ status รายตัว เพราะ status ของทุก Phase ผูกกันเสมอ
// ถ้าแก้ทีละตัวจะสร้างสถานะที่เป็นไปไม่ได้ เช่น Phase 1 ยังไม่ถึง แต่ Phase 3 เสร็จแล้ว
// จึงให้กรอกแค่เนื้อหา แล้วคุมความคืบหน้าด้วยตัวเลขขั้นที่กำลังทำตัวเดียว
type PhaseContent = Omit<StepperPhase, 'status'>;
type DemoArgs = {
  phases: PhaseContent[];
  current: number;
  label?: string;
};

// ⚠️ current ไม่ใช่ prop ของ Stepper เป็นตัวคุมของ story เท่านั้น
// จึงต้องห่อด้วย component ตัวกลาง ไม่ใช่ยัด current เข้า Meta<typeof Stepper> แล้วหลอก TypeScript ด้วย cast
// prop จริงของ Stepper อ่านได้ที่ README.md และใบเอกสารในไฟล์ออกแบบหน้า 28 Stepper
const StepperDemo = ({ phases, current, ...rest }: DemoArgs) => (
  <Stepper
    {...rest}
    phases={phases.map((phase, index) => ({
      ...phase,
      status: index + 1 < current ? 'complete' : index + 1 === current ? 'current' : 'upcoming',
    }))}
  />
);

const PHASES: PhaseContent[] = [
  { label: 'Phase 1', title: 'ออกแบบ', description: 'Prototype ทุกหน้าผ่านการตรวจสอบ', date: '2 ธ.ค. 2569' },
  { label: 'Phase 2', title: 'พัฒนา', description: 'กำลังพัฒนา ยังไม่ขึ้น staging' },
  { label: 'Phase 3', title: 'ทดสอบ', description: 'ตรวจไฟล์ของ IT (ขั้น 8)' },
  { label: 'Phase 4', title: 'ใช้งานจริง', description: 'deploy ขึ้น staging (ขั้น 16)' },
];

const meta: Meta<typeof StepperDemo> = {
  title: 'Molecules (Element)/28 Stepper/Stepper Component',
  component: StepperDemo,
  parameters: { layout: 'padded' },
  argTypes: {
    current: {
      name: 'ขั้นที่กำลังทำ (ตัวคุมของ story ไม่ใช่ prop)',
      description: 'ลากเพื่อไล่ดูทุกสถานะ 0 คือยังไม่เริ่ม เลขเกินจำนวน Phase คือเสร็จครบแล้ว',
      control: { type: 'range', min: 0, max: 8, step: 1 },
    },
    phases: { name: 'เนื้อหาแต่ละ Phase', description: 'สถานะคำนวณจากขั้นที่กำลังทำ จึงไม่ต้องกรอกเอง' },
    label: { name: 'ชื่อเส้นทางสำหรับโปรแกรมอ่านหน้าจอ' },
  },
  args: { phases: PHASES, current: 2 },
};
export default meta;

type Story = StoryObj<typeof StepperDemo>;

export const Default: Story = { name: 'Stepper' };
