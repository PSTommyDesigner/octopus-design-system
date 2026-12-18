/** ตัวอย่าง ai-chat สำหรับหน้า Candidates ใช้ token --otpds- ล้วน ยังไม่ใช่ component ของระบบ */
import React from 'react'
import { Icon } from '../../components/Icon'

const bubble = (mine: boolean): React.CSSProperties => ({
  maxWidth: '78%',
  alignSelf: mine ? 'flex-end' : 'flex-start',
  background: mine ? 'var(--otpds-color-background-brand-solid)' : 'var(--otpds-color-background-general-secondary)',
  color: mine ? 'var(--otpds-color-text-primary-on-brand)' : 'var(--otpds-color-text-general-heading)',
  borderRadius: 'var(--otpds-card-radius-top-left)',
  padding: 'var(--otpds-size-space-s1-lg) var(--otpds-size-space-s2-sm)',
  fontFamily: 'var(--otpds-typography-font-family-body-sm)',
  fontSize: 'var(--otpds-typography-font-size-body-sm)',
  lineHeight: 'var(--otpds-typography-line-height-body-sm)',
})

export default function AiChatDemo() {
  return (
    <div style={{
      width: 340,
      background: 'var(--otpds-color-background-general-primary)',
      border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      borderRadius: 'var(--otpds-card-radius-top-left)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-lg)',
        padding: 'var(--otpds-size-space-s2-sm)',
        borderBottom: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      }}>
        <span aria-hidden="true" style={{ width: 20, height: 20, display: 'inline-flex', color: 'var(--otpds-color-text-brand-primary)' }}>
          <Icon name="chat" size="100%" />
        </span>
        <strong style={{
          color: 'var(--otpds-color-text-general-heading)',
          fontFamily: 'var(--otpds-typography-font-family-label-md)',
          fontSize: 'var(--otpds-typography-font-size-label-md)',
        }}>น้องเนเน่</strong>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--otpds-size-space-s1-lg)', padding: 'var(--otpds-size-space-s2-sm)' }}>
        <span style={bubble(false)}>สวัสดีค่ะ ให้ช่วยอะไรดีคะ</span>
        <span style={bubble(true)}>สรุปยอดวิวสัปดาห์นี้ให้หน่อย</span>
        <span style={{ ...bubble(false), display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          {[0, 1, 2].map((i) => (
            <span key={i} aria-hidden="true" style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'var(--otpds-color-text-quaternary-default)',
              opacity: 0.4 + i * 0.25,
            }} />
          ))}
          <span style={{ color: 'var(--otpds-color-text-quaternary-default)' }}>กำลังพิมพ์</span>
        </span>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 'var(--otpds-size-space-s1-lg)',
        padding: 'var(--otpds-size-space-s2-sm)',
        borderTop: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
      }}>
        <span style={{
          flex: 1,
          border: 'var(--otpds-divider-thickness) solid var(--otpds-color-border-general-tertiary)',
          borderRadius: 'var(--otpds-button-radius-top-left-md)',
          padding: 'var(--otpds-size-space-s1-lg) var(--otpds-size-space-s2-xs)',
          color: 'var(--otpds-color-text-quaternary-default)',
          fontFamily: 'var(--otpds-typography-font-family-body-sm)',
          fontSize: 'var(--otpds-typography-font-size-body-sm)',
        }}>พิมพ์ข้อความ</span>
        <span aria-hidden="true" style={{ width: 24, height: 24, display: 'inline-flex', color: 'var(--otpds-color-text-brand-primary)' }}>
          <Icon name="send" size="100%" />
        </span>
      </div>
    </div>
  )
}
