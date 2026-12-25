// ไฟล์ออกแบบหน้า 27 Breadcrumb มีชุด _breadcrumb-item (ชิ้นส่วนฐาน 4 แบบ) กับ breadcrumb (แถวสำเร็จ)
// ข้อความตัวอย่างยกมาจาก prototype ของ ATS ซึ่งเป็นโปรเจกต์ที่เสนอ component นี้เข้ามา
import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import '../../tokens/output/css/typography.css';
import { Breadcrumb } from './Breadcrumb';

const meta: Meta<typeof Breadcrumb> = {
  title: 'Molecules (Element)/27 Breadcrumb/Breadcrumb Component',
  component: Breadcrumb,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof Breadcrumb>;

const ATS = [
  { label: 'ภาพรวม', href: '/' },
  { label: 'จัดการ role', href: '/roles' },
  { label: 'เพิ่มผู้ใช้' },
];

export const Default: Story = {
  name: 'สามชั้น ตามภาพ ATS',
  args: { items: ATS },
};

export const WithHomeIcon: Story = {
  name: 'ชั้นแรกเป็นไอคอนหน้าหลัก',
  args: {
    items: [
      { label: 'หน้าหลัก', href: '/', icon: 'home' },
      { label: 'จัดการ role', href: '/roles' },
      { label: 'เพิ่มผู้ใช้' },
    ],
  },
};

export const TwoLevels: Story = {
  name: 'สองชั้น สั้นที่สุดที่ยังมีประโยชน์',
  args: { items: [{ label: 'ภาพรวม', href: '/' }, { label: 'ตั้งค่า' }] },
};

export const Collapsed: Story = {
  name: 'หกชั้น ตัดกลางทิ้งเหลือสี่',
  args: {
    items: [
      { label: 'ภาพรวม', href: '/' },
      { label: 'ตั้งค่าระบบ', href: '/settings' },
      { label: 'ผู้ใช้และสิทธิ์', href: '/settings/users' },
      { label: 'จัดการ role', href: '/settings/users/roles' },
      { label: 'role ผู้ดูแล', href: '/settings/users/roles/admin' },
      { label: 'เพิ่มผู้ใช้' },
    ],
  },
};

export const LongLabel: Story = {
  name: 'ชื่อยาว ตัดด้วย CSS ชื่อเต็มยังอยู่',
  // ตัดเฉพาะชั้นปัจจุบันซึ่งเป็นชั้นที่ยาว ชั้นที่กดได้ยังเต็มทุกชั้น
  // ถ้าชั้นที่กดได้ยาวจนล้นกรอบ ให้แก้ด้วย maxItems ไม่ใช่บีบทุกชั้น ดู story หกชั้น
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <Breadcrumb {...args} />
    </div>
  ),
  args: {
    items: [
      { label: 'ภาพรวม', href: '/' },
      { label: 'จัดการ role', href: '/roles' },
      { label: 'รายละเอียดรายการที่ต้องตรวจสอบเพิ่มเติมก่อนส่งอนุมัติ' },
    ],
  },
};
