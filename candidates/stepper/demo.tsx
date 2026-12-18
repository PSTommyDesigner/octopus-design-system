/** ตัวอย่าง stepper สำหรับหน้า Candidates ใช้ token --otpds- ล้วน ยังไม่ใช่ component ของระบบ */
import React from 'react'
import { Icon } from '../../components/Icon'

type State = 'done' | 'current' | 'todo'
const STEPS: { label: string; state: State }[] = [
  { label: 'ตั้งเรื่อง', state: 'done' },
  { label: 'ออกแบบ', state: 'done' },
  { label: 'พัฒนา', state: 'current' },
  { label: 'ขึ้นระบบ', state: 'todo' },
]

const dot = (state: State): React.CSSProperties => ({
  width: 24,
  height: 24,
  flex: 'none',
  borderRadius: '50%',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: state === 'todo' ? 'var(--otpds-color-background-general-tertiary)' : 'var(--otpds-color-background-brand-solid)',
  color: state === 'todo' ? 'var(--otpds-color-text-quaternary-default)' : 'var(--otpds-color-text-primary-on-brand)',
  fontFamily: 'var(--otpds-typography-font-family-label-xs)',
  fontSize: 'var(--otpds-typography-font-size-label-xs)',
})

export default function StepperDemo() {
  return (
    <ol style={{ display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-sm)', listStyle: 'none', margin: 0, padding: 0, flexWrap: 'wrap' }}>
      {STEPS.map((s, i) => (
        <li key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-sm)' }}>
          <span style={dot(s.state)} aria-hidden="true">
            {s.state === 'done' ? <span style={{ display: 'inline-flex', width: 14, height: 14 }}><Icon name="check" size="100%" /></span> : i + 1}
          </span>
          <span style={{
            color: s.state === 'todo' ? 'var(--otpds-color-text-quaternary-default)' : 'var(--otpds-color-text-general-heading)',
            fontFamily: 'var(--otpds-typography-font-family-body-sm)',
            fontSize: 'var(--otpds-typography-font-size-body-sm)',
            whiteSpace: 'nowrap',
          }}>{s.label}</span>
          {i < STEPS.length - 1 ? (
            <span aria-hidden="true" style={{ width: 24, height: 'var(--otpds-divider-thickness)', background: 'var(--otpds-color-border-general-tertiary)', margin: '0 var(--otpds-size-space-s1-sm)' }} />
          ) : null}
        </li>
      ))}
    </ol>
  )
}
