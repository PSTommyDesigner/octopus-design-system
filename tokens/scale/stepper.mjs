// ─────────────────────────────────────────────────────────────
// STEPPER เส้นทางขั้นตอน แบบสรุปต่อ Phase (หน้า 28 Stepper)
//
// งานวิจัยอยู่ที่ docs/research/stepper-component.md
//
// ── ของเราไม่ใช่ wizard ──────────────────────────────────────
//   ตัวอย่างในตลาดเกือบทั้งหมดเป็นฟอร์มหลายหน้าที่คนใช้เดินผ่านทีละขั้น
//   ของ ATS เป็นป้ายบอกสถานะว่าโปรเจกต์เดินไปถึงไหน คนดูไม่ได้เป็นคนเดิน
//   จึงไม่มีสถานะ hover หรือ focus ของตัวขั้น และไม่มี token ของสถานะเหล่านั้น
//
// ── ป้าย Phase ไม่ได้วาดเอง ──────────────────────────────────
//   ป้ายเป็น pill-tag ที่มีอยู่แล้ว ขนาด มุมโค้ง และสีจึงมาจาก token ของ pill-tag
//   ไอคอนสถานะก็เป็น icon ของระบบ check สำหรับเสร็จแล้ว schedule สำหรับกำลังทำ
//   close สำหรับยังไม่ถึง (ผู้ใช้ยืนยัน 2026-12-22 ดูงานวิจัยหัวข้อ 6)
//
// ── เหลือสามค่าที่เป็นของ stepper เอง ───────────────────────
//   เส้นเชื่อมระหว่างป้าย กับจังหวะห่างสองระดับของบล็อกข้อความใต้ป้าย
//
// ── ระยะระหว่างคอลัมน์ Phase ไม่ทำเป็น token (ตัดสิน 2026-12-24) ──
//   ภาพที่ผู้ใช้ส่งมาแสดงสี่คอลัมน์กระจายเต็มความกว้างที่มี ไม่ใช่ห่างกันเป็นค่าคงที่
//   และงานวิจัยหัวข้อ 5 บอกว่าสี่ช่องต้องตกบรรทัดได้บนจอแคบ
//   ระยะจึงเป็นผลของ layout ไม่ใช่ค่าของ component หลักเดียวกับ divider ที่ไม่ทำ token ความยาว
// ─────────────────────────────────────────────────────────────
import { SPACE_SCALE } from './global-scale.config.mjs';
import { THICKNESS as DIVIDER_THICKNESS } from './divider.mjs';

export const name = 'stepper';

export const CONNECTOR_THICKNESS = 2;
export const GAP_PILL_TO_TEXT = SPACE_SCALE.s2.xs; // 12px
export const GAP_TEXT_ROW = SPACE_SCALE.s1.sm;     // 4px

export function build(dim) {
  if (!Number.isInteger(CONNECTOR_THICKNESS) || CONNECTOR_THICKNESS < 1) {
    throw new Error(`stepper: ความหนาเส้นเชื่อมต้องเป็นจำนวนเต็มอย่างน้อย 1 (ได้ ${CONNECTOR_THICKNESS})`);
  }
  if (GAP_PILL_TO_TEXT !== SPACE_SCALE.s2.xs || GAP_TEXT_ROW !== SPACE_SCALE.s1.sm) {
    throw new Error('stepper: ระยะห่างต้องมาจากสเกลกลาง ไม่ใช่เลขลอย');
  }

  const component = {
    'connector-thickness': {
      ...dim(CONNECTOR_THICKNESS),
      $description:
        `ความหนาเส้นเชื่อมระหว่างป้าย Phase เท่ากับ ${CONNECTOR_THICKNESS}px ` +
        `หนากว่าเส้นคั่น divider ที่ ${DIVIDER_THICKNESS}px โดยตั้งใจ เพราะคนละหน้าที่ ` +
        `เส้นคั่นแบ่งเนื้อหาออกจากกัน ส่วนเส้นนี้ลากเชื่อมให้เห็นว่าเป็นเส้นทางเดียวกัน ` +
        `และต้องอ่านออกว่าช่วงไหนเดินผ่านมาแล้วจากสีที่ต่างกัน`,
    },
    gap: {
      'pill-to-text': {
        ...dim(GAP_PILL_TO_TEXT),
        $description:
          `ระยะจากป้าย Phase ลงมาถึงบล็อกข้อความ เท่ากับ ${GAP_PILL_TO_TEXT}px ` +
          `ห่างกว่าระยะระหว่างบรรทัดในบล็อก เพื่อให้เห็นว่าป้ายกับข้อความเป็นคนละกลุ่ม`,
      },
      'text-row': {
        ...dim(GAP_TEXT_ROW),
        $description:
          `ระยะระหว่างบรรทัดในบล็อกข้อความใต้ป้าย เท่ากับ ${GAP_TEXT_ROW}px ` +
          `ใช้กับชื่อ Phase คำอธิบายขั้นย่อย และวันที่ ทั้งสามบรรทัดเป็นกลุ่มเดียวกันจึงชิดกัน`,
      },
    },
  };

  return { name, semantic: null, component, radius: null, radiusAppliesTo: [] };
}
