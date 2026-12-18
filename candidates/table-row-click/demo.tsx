/** ตัวอย่าง table-row-click ตัวนี้ merged เข้า Table เดิมเป็น prop stretchToRow ของคอลัมน์ */
import React from 'react'

const ROWS = [
  ['ฝ่ายข่าว', '12 แอป'],
  ['ฝ่ายการตลาด', '8 แอป'],
]

export default function TableRowClickDemo() {
  return (
    <div style={{
      border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      borderRadius: 'var(--otpds-card-radius-top-left)',
      overflow: 'hidden',
      fontFamily: 'var(--otpds-typography-font-family-body-sm)',
      fontSize: 'var(--otpds-typography-font-size-body-sm)',
    }}>
      {ROWS.map(([a, b], i) => (
        <div key={a} style={{
          display: 'flex', justifyContent: 'space-between',
          padding: 'var(--otpds-size-space-s1-lg) var(--otpds-size-space-s2-sm)',
          background: i === 0 ? 'var(--otpds-color-background-general-secondary)' : 'transparent',
          borderBottom: i === 0 ? 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)' : 'none',
        }}>
          <span style={{ color: 'var(--otpds-color-text-brand-primary)' }}>{a}</span>
          <span style={{ color: 'var(--otpds-color-text-general-text)' }}>{b}</span>
        </div>
      ))}
    </div>
  )
}
