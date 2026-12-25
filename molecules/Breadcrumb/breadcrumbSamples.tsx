import { Breadcrumb } from '../../components/Breadcrumb'
import type { SampleRenderer } from '../../foundations/shared/AtomDoc'

// ตารางแปลงชุดในไฟล์ออกแบบ (หน้า 27 Breadcrumb) เป็น Breadcrumb จริงในโค้ด
// ⚠️ ไม่มีตัวแปลงของ _breadcrumb-item เพราะโค้ดไม่มี component ของชั้นเดี่ยว
//    Breadcrumb ถือว่าชั้นสุดท้ายคือหน้าปัจจุบันเสมอ ถ้าส่งชั้นเดียวจะได้ชั้นปัจจุบัน ไม่ใช่ชั้นที่กดได้
//    ชั้นเดี่ยวจึงดูได้ในไฟล์ออกแบบเท่านั้น สคริปต์ดึงเอกสารก็ไม่อ่านชุดนั้นด้วยเหตุผลเดียวกัน
export const breadcrumbSamples: Record<string, SampleRenderer> = {
  breadcrumb: () => (
    <Breadcrumb
      items={[
        { label: 'ภาพรวม', href: '#' },
        { label: 'จัดการ role', href: '#' },
        { label: 'เพิ่มผู้ใช้' },
      ]}
    />
  ),
}
