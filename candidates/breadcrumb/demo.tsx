/** ตัวอย่าง breadcrumb สำหรับหน้า Candidates ใช้ token --otpds- ล้วน ยังไม่ใช่ component ของระบบ */
import React from 'react'
import { Icon } from '../../components/Icon'

const link: React.CSSProperties = {
  color: 'var(--otpds-color-text-brand-primary)',
  textDecoration: 'none',
  fontFamily: 'var(--otpds-typography-font-family-body-sm)',
  fontSize: 'var(--otpds-typography-font-size-body-sm)',
  lineHeight: 'var(--otpds-typography-line-height-body-sm)',
}
const sep: React.CSSProperties = {
  display: 'inline-flex',
  width: 16,
  height: 16,
  color: 'var(--otpds-color-text-quaternary-default)',
}

export default function BreadcrumbDemo() {
  return (
    <nav aria-label="เส้นทางหน้า" style={{ display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-lg)', flexWrap: 'wrap' }}>
      <span style={{ display: 'inline-flex', width: 16, height: 16, color: 'var(--otpds-color-text-brand-primary)' }}>
        <Icon name="home" size="100%" />
      </span>
      <a href="#breadcrumb-demo" style={link}>ภาพรวม</a>
      <span style={sep}><Icon name="chevron-right" size="100%" /></span>
      <a href="#breadcrumb-demo" style={link}>จัดการ role</a>
      <span style={sep}><Icon name="chevron-right" size="100%" /></span>
      <span aria-current="page" style={{ ...link, color: 'var(--otpds-color-text-general-text)' }}>เพิ่มผู้ใช้</span>
    </nav>
  )
}
