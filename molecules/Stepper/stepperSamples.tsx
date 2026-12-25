import { Stepper, type StepperPhaseStatus } from '../../components/Stepper'
import type { SampleRenderer } from '../../foundations/shared/AtomDoc'

// ตารางแปลงชุดในไฟล์ออกแบบ (หน้า 28 Stepper) เป็น Stepper จริงในโค้ด
// แกน status คือสถานะของ Phase นั้น ส่วนแกน connector คือสถานะของ Phase ถัดไป
// จึงวาด _stepper-phase เป็นสอง Phase เมื่อ connector ไม่ใช่ none เพราะเส้นเชื่อมรับสีจาก Phase ทางขวา
type P = Parameters<SampleRenderer>[0]
const STATUS: readonly string[] = ['complete', 'current', 'upcoming']
const status = (v: unknown, fallback: StepperPhaseStatus): StepperPhaseStatus =>
  typeof v === 'string' && STATUS.includes(v) ? (v as StepperPhaseStatus) : fallback

const CONTENT: Record<StepperPhaseStatus, { label: string; title: string; description: string; date?: string }> = {
  complete: { label: 'Phase 1', title: 'ออกแบบ', description: 'Prototype ทุกหน้าผ่านการตรวจสอบ', date: '2 ธ.ค. 2569' },
  current: { label: 'Phase 2', title: 'พัฒนา', description: 'กำลังพัฒนา ยังไม่ขึ้น staging' },
  upcoming: { label: 'Phase 3', title: 'ทดสอบ', description: 'ตรวจไฟล์ของ IT (ขั้น 8)' },
}

export const stepperSamples: Record<string, SampleRenderer> = {
  '_stepper-phase': (p: P) => {
    const self = status(p.status, 'complete')
    const next = typeof p.connector === 'string' && p.connector !== 'none' ? status(p.connector, 'upcoming') : null
    const phases = [{ ...CONTENT[self], status: self }]
    if (next) phases.push({ ...CONTENT[next], status: next })
    return <Stepper phases={phases} />
  },
  stepper: () => (
    <Stepper
      phases={[
        { label: 'Phase 1', title: 'ออกแบบ', description: 'Prototype ทุกหน้าผ่านการตรวจสอบ', date: '2 ธ.ค. 2569', status: 'complete' },
        { label: 'Phase 2', title: 'พัฒนา', description: 'กำลังพัฒนา ยังไม่ขึ้น staging', status: 'current' },
        { label: 'Phase 3', title: 'ทดสอบ', description: 'ตรวจไฟล์ของ IT (ขั้น 8)', status: 'upcoming' },
        { label: 'Phase 4', title: 'ใช้งานจริง', description: 'deploy ขึ้น staging (ขั้น 16)', status: 'upcoming' },
      ]}
    />
  ),
}
