// ไฟล์ออกแบบหน้า 28 Stepper มีชุด _stepper-phase (ชิ้นส่วนฐาน 12 แบบ) กับ stepper (แถวสำเร็จสี่ Phase)
// ข้อมูลตัวอย่างยกมาจากภาพสองรูปที่ผู้ใช้ส่งมา ซึ่งเป็นหน้ารายละเอียดแอปของ ATS
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../tokens/output/css/typography.css';
import { Stepper } from './Stepper';

const meta: Meta<typeof Stepper> = {
  title: 'Molecules (Element)/28 Stepper/Stepper Component',
  component: Stepper,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof Stepper>;

export const InProgress: Story = {
  name: 'กำลังทำอยู่ Phase 2',
  args: {
    phases: [
      { label: 'Phase 1', title: 'ออกแบบ', description: 'Prototype ทุกหน้าผ่านการตรวจสอบ', date: '2 ธ.ค. 2569', status: 'complete' },
      { label: 'Phase 2', title: 'พัฒนา', description: 'กำลังพัฒนา ยังไม่ขึ้น staging', status: 'current' },
      { label: 'Phase 3', title: 'ทดสอบ', description: 'ตรวจไฟล์ของ IT (ขั้น 8)', status: 'upcoming' },
      { label: 'Phase 4', title: 'ใช้งานจริง', description: 'deploy ขึ้น staging (ขั้น 16)', status: 'upcoming' },
    ],
  },
};

export const AllComplete: Story = {
  name: 'เสร็จครบทุก Phase',
  args: {
    phases: [
      { label: 'Phase 1', title: 'ออกแบบ', description: 'Prototype ทุกหน้าผ่านการตรวจสอบ', date: '27 พ.ย. 2569', status: 'complete' },
      { label: 'Phase 2', title: 'พัฒนา', description: 'เปิด MR เข้า staging (ขั้น 7)', status: 'complete' },
      { label: 'Phase 3', title: 'ทดสอบ', description: 'merge เข้า staging (ขั้น 15)', date: '4 ธ.ค. 2569', status: 'complete' },
      { label: 'Phase 4', title: 'ใช้งานจริง', description: 'deploy ขึ้น production (ขั้น 20)', date: '2 ธ.ค. 2569', status: 'complete' },
    ],
  },
};

export const JustStarted: Story = {
  name: 'เพิ่งเริ่ม Phase แรก',
  args: {
    phases: [
      { label: 'Phase 1', title: 'ออกแบบ', description: 'กำลังทำ prototype', status: 'current' },
      { label: 'Phase 2', title: 'พัฒนา', status: 'upcoming' },
      { label: 'Phase 3', title: 'ทดสอบ', status: 'upcoming' },
      { label: 'Phase 4', title: 'ใช้งานจริง', status: 'upcoming' },
    ],
  },
};

export const ThreePhases: Story = {
  name: 'สาม Phase ไม่ตายตัวว่าต้องสี่',
  args: {
    phases: [
      { label: 'ขั้นที่ 1', title: 'รับเรื่อง', description: 'รับคำขอครบแล้ว', date: '1 ธ.ค. 2569', status: 'complete' },
      { label: 'ขั้นที่ 2', title: 'ตรวจสอบ', description: 'รอผลจากฝ่ายบัญชี', status: 'current' },
      { label: 'ขั้นที่ 3', title: 'อนุมัติ', status: 'upcoming' },
    ],
  },
};
