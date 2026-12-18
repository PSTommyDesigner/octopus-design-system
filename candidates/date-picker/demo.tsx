/** ตัวอย่าง date-picker สำหรับหน้า Candidates ใช้ token --otpds- ล้วน ยังไม่ใช่ component ของระบบ */
import React from 'react'
import { Icon } from '../../components/Icon'

const DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
const START = 3   // วันแรกของเดือนตรงกับคอลัมน์ที่ 4
const DAYS_IN = 31
const RANGE: [number, number] = [8, 16]

const cell = (d: number | null): React.CSSProperties => {
  const inRange = d !== null && d >= RANGE[0] && d <= RANGE[1]
  const edge = d === RANGE[0] || d === RANGE[1]
  return {
    height: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: edge ? 'var(--otpds-button-radius-top-left-md)' : 0,
    background: edge ? 'var(--otpds-color-background-brand-solid)' : inRange ? 'var(--otpds-color-background-brand-primary)' : 'transparent',
    color: edge ? 'var(--otpds-color-text-primary-on-brand)' : 'var(--otpds-color-text-general-heading)',
    fontFamily: 'var(--otpds-typography-font-family-body-sm)',
    fontSize: 'var(--otpds-typography-font-size-body-sm)',
  }
}

export default function DatePickerDemo() {
  const cells: (number | null)[] = [
    ...Array.from({ length: START }, () => null),
    ...Array.from({ length: DAYS_IN }, (_, i) => i + 1),
  ]
  return (
    <div style={{
      width: 300,
      background: 'var(--otpds-color-background-general-primary)',
      border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      borderRadius: 'var(--otpds-card-radius-top-left)',
      padding: 'var(--otpds-size-space-s2-sm)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--otpds-size-space-s1-lg)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span aria-hidden="true" style={{ width: 20, height: 20, display: 'inline-flex', color: 'var(--otpds-color-text-general-text)' }}><Icon name="chevron-left" size="100%" /></span>
        <strong style={{
          color: 'var(--otpds-color-text-general-heading)',
          fontFamily: 'var(--otpds-typography-font-family-label-md)',
          fontSize: 'var(--otpds-typography-font-size-label-md)',
        }}>ธันวาคม 2569</strong>
        <span aria-hidden="true" style={{ width: 20, height: 20, display: 'inline-flex', color: 'var(--otpds-color-text-general-text)' }}><Icon name="chevron-right" size="100%" /></span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {DAYS.map((d) => (
          <span key={d} style={{
            height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--otpds-color-text-quaternary-default)',
            fontFamily: 'var(--otpds-typography-font-family-label-xs)',
            fontSize: 'var(--otpds-typography-font-size-label-xs)',
          }}>{d}</span>
        ))}
        {cells.map((d, i) => <span key={i} style={cell(d)}>{d ?? ''}</span>)}
      </div>
      <p style={{
        margin: 0,
        color: 'var(--otpds-color-text-general-text)',
        fontFamily: 'var(--otpds-typography-font-family-body-xs)',
        fontSize: 'var(--otpds-typography-font-size-body-xs)',
      }}>เลือกช่วง 8 ถึง 16 ธันวาคม 2569</p>
    </div>
  )
}
