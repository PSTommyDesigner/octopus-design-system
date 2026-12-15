# Nation Group Brand Codes (ตัวย่อ 3 ตัวอักษร)

> มาตรฐานตัวย่อของ Nation Group Thailand + แบรนด์ในเครือ 13 แบรนด์ ใช้เป็น **brand-theme/mode identifier** (เว็บลูก) ส่วน **token namespace prefix** (core) แยกออกไปเป็นชื่อของ design system แล้ว ดูหัวข้อถัดไป

## หลักการ
- **ตัวย่อ = 3 ตัวอักษร ตัวเล็กทั้งหมด** (identifier-safe: ใช้ได้ทั้ง CSS var, JS, Figma mode, ชื่อไฟล์) ใช้กับ **รหัสแบรนด์** เท่านั้น ไม่ใช่กับ core namespace
- **1 แบรนด์ = 1 code ตายตัว** ไม่เปลี่ยนตามแคมเปญ/โลโก้
- แบรนด์ในเครือ = ใช้ code เป็นชื่อ **brand theme/mode** (เฟส multi-brand) token ชื่อเดียวกันทุกแบรนด์ ต่างแค่ค่าสีตาม mode

## core namespace แยกจากรหัสแบรนด์แล้ว (2026-12-15)

เดิม `ntg` ทำสองหน้าที่พร้อมกัน เป็นทั้งรหัสแบรนด์ของบริษัทและ core namespace ของ design system
พอ design system มีชื่อของตัวเองคือ **Octopus Design System by Nation Group Thailand** สองอย่างนี้จึงแยกกัน

| เรื่อง | ค่า | หมายเหตุ |
|---|---|---|
| core namespace ของ design system | `otpds` | CSS var prefix `--otpds-...` และคลาส `.otpds-typography-*` |
| รหัสแบรนด์ของบริษัท | `ntg` | ยังอยู่ในตารางข้างล่างเหมือนเดิม ใช้เป็นชื่อ brand theme/mode |

- **core namespace ไม่ต้องเป็น 3 ตัวอักษร** เพราะไม่ใช่รหัสแบรนด์ มันคือชื่อย่อของ design system `otpds` จึงยาว 5 ตัวได้
- **ประวัติของ prefix** `--nation-` → `--ntg-` (2026-07-16) → `--otpds-` (2026-12-15 ตอนเปลี่ยนชื่อระบบเป็น Octopus)
- ⚠️ **palette `ntgds1` และ `ntgds2`** ยังชื่อเดิม เพราะเป็นชื่อตัวแปรใน Figma ไม่ใช่ prefix ตอนนี้จึงอ่านว่า `--otpds-color-ntgds1-*` ถ้าจะเปลี่ยนต้องแก้ในไฟล์ออกแบบก่อน แล้วค่อย pull ลงมา

## ตาราง code

| code | แบรนด์ | หมายเหตุ |
|---|---|---|
| **`ntg`** | เนชั่น กรุ๊ป ไทยแลนด์ (Nation Group Thailand) | รหัสแบรนด์ของบริษัท ไม่ใช่ core namespace อีกต่อไป (แยกเมื่อ 2026-12-15) |
| `bkk` | กรุงเทพธุรกิจ (Bangkokbiznews) | เว็บลูก |
| `ksn` | ขอบสนาม (Khobsanam) | เว็บลูก |
| `kcl` | คมชัดลึก (Komchadluek) | เว็บลูก |
| `nts` | เนชั่นสตอรี่ (Nation Story) | เว็บลูก |
| `ntv` | เนชั่น ทีวี (Nation TV) | เว็บลูก |
| `ptd` | โพสต์ทูเดย์ (Posttoday) | เว็บลูก |
| `spn` | สปริงนิวส์ (Spring News) | เว็บลูก |
| `thn` | ไทยนิวส์ (Thai News) | เว็บลูก |
| `tnw` | ทีนิวส์ (Tnews) | เว็บลูก (เพิ่ม 2026-08-27 ตอนทำหน้า 08 Logo เดิมมีโลโก้แต่ไม่มีรหัส) |
| `tsk` | ฐานเศรษฐกิจ (Thansettakij) | เว็บลูก |
| `tnt` | เดอะเนชั่น (The Nation) | เว็บลูก |
| `tpp` | เดอะพีเพิล (The People) | เว็บลูก |

## การใช้งาน (สถาปัตยกรรม multi-brand)
- **ตอนนี้:** ทำ core DS (master) ให้เสร็จก่อน · token prefix = `--otpds-`
- **เฟส multi-brand:** เว็บลูกต่างกันแค่ brand color/layout, component คล้ายกัน + แต่ละแบรนด์มี dark mode → ทำเป็น **theme layer**
  - **brand color = ชั้น primitive ที่ swap ตาม brand** · semantic + component (ชื่อเดียวกันทุกแบรนด์) ไม่ต้องแตะ
  - **⚠️ Figma mode limit** (Pro = 4 modes/collection, ไม่ใช่ Enterprise) → 12 แบรนด์ × light/dark ใส่เป็น mode รวมไม่ได้ · ทางออก: **per-brand collection** (แต่ละแบรนด์ 2 mode) หรือ **brand ที่ build layer** (Style Dictionary gen `variables-<code>.css` ต่อแบรนด์ แนะนำ)
  - layout ต่าง = จัดการที่ component variant/responsive ไม่ใช่ token
