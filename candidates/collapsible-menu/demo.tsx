/** ตัวอย่าง collapsible-menu สำหรับหน้า Candidates ใช้ token --otpds- ล้วน ยังไม่ใช่ component ของระบบ */
import React from 'react'
import { Icon } from '../../components/Icon'

const ITEMS = ['ภาพรวม', 'ข่าวทั้งหมด', 'หมวดหมู่', 'ผู้เขียน', 'ตั้งค่า']

export default function CollapsibleMenuDemo() {
  return (
    <div style={{
      width: 320,
      background: 'var(--otpds-color-background-general-primary)',
      border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      borderRadius: 'var(--otpds-card-radius-top-left)',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'var(--otpds-size-space-s2-sm)',
        borderBottom: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      }}>
        <strong style={{
          color: 'var(--otpds-color-text-general-heading)',
          fontFamily: 'var(--otpds-typography-font-family-label-md)',
          fontSize: 'var(--otpds-typography-font-size-label-md)',
        }}>One CMS</strong>
        <span aria-hidden="true" style={{ width: 24, height: 24, display: 'inline-flex', color: 'var(--otpds-color-text-general-heading)' }}>
          <Icon name="close" size="100%" />
        </span>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {ITEMS.map((t, i) => (
          <li key={t} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: 'var(--otpds-size-space-s1-lg) var(--otpds-size-space-s2-sm)',
            background: i === 0 ? 'var(--otpds-color-background-brand-primary)' : 'transparent',
            borderBottom: i < ITEMS.length - 1 ? 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)' : 'none',
            color: i === 0 ? 'var(--otpds-color-text-brand-primary)' : 'var(--otpds-color-text-general-heading)',
            fontFamily: 'var(--otpds-typography-font-family-body-sm)',
            fontSize: 'var(--otpds-typography-font-size-body-sm)',
          }}>
            {t}
            <span aria-hidden="true" style={{ width: 16, height: 16, display: 'inline-flex', opacity: 0.6 }}>
              <Icon name="chevron-right" size="100%" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
