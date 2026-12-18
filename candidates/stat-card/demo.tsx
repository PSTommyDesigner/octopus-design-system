/** ตัวอย่าง stat-card ตัวนี้ merged แล้ว จึงเรียก component จริงของระบบมาแสดง */
import React from 'react'
import { StatCard } from '../../components/StatCard'

export default function StatCardDemo() {
  return (
    <div style={{ display: 'flex', gap: 'var(--otpds-size-space-s2-sm)', flexWrap: 'wrap' }}>
      <div style={{ width: 200 }}><StatCard label="ข่าวที่สร้าง" value="1,284" unit="ข่าว" series={1} /></div>
      <div style={{ width: 200 }}><StatCard label="ยอดวิว" value="86,420" unit="ครั้ง" series={3} /></div>
    </div>
  )
}
