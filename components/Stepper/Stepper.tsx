/**
 * Stepper Octopus Design System
 *
 * เส้นทางขั้นตอนแบบสรุปต่อ Phase บอกว่างานหนึ่งเดินไปถึงไหนแล้ว
 * ตรงกับ component `stepper` ในไฟล์ออกแบบหน้า 28 Stepper
 * ที่มาของทุกการตัดสินใจ docs/research/stepper-component.md
 *
 * ⚠️ ตัวนี้ไม่ใช่ wizard และกดไม่ได้ทั้งแถบ
 *    ตัวอย่างในตลาดเกือบทั้งหมดเป็นฟอร์มหลายหน้าที่คนใช้เดินผ่านทีละขั้น
 *    ของเราเป็นป้ายบอกสถานะ คนดูไม่ได้เป็นคนเดิน จึงไม่ครอบด้วย nav
 *    ถ้าครอบ nav คนที่ใช้โปรแกรมอ่านหน้าจอจะกระโดดเข้ามาแล้วไม่เจอลิงก์สักอัน
 *    ใช้ section ที่มีชื่อแทน และขั้นที่ผ่านมาแล้วก็กดกลับไม่ได้
 *
 * ⚠️ ไอคอนสถานะต้องมีชื่อที่อ่านออกเสียงได้ และชื่อต้องไม่ใช่ความหมายของรูป
 *    ไอคอนของ Phase ที่ยังไม่ถึงเป็นกากบาท ซึ่งปกติแปลว่าล้มเหลว (ผู้ใช้ยืนยันรูปนี้ 2026-12-22)
 *    ชื่อที่อ่านออกเสียงจึงต้องเป็น "ยังไม่ถึง" ไม่ใช่ "ไม่ผ่าน"
 *    เพราะคนที่ใช้โปรแกรมอ่านหน้าจอจะไม่เห็นรูป และต้องไม่เข้าใจผิดตามรูป
 *    ⚠️ ถ้าวันหนึ่งต้องแสดง Phase ที่ติดปัญหาจริง จะใช้กากบาทไม่ได้แล้ว ต้องหาไอคอนอื่น
 *
 * ⚠️ มี aria-current="step" ได้ขั้นเดียวเท่านั้น
 *    ถ้าส่ง status current มาหลายตัว จะผิดข้อกำหนดและโปรแกรมอ่านหน้าจอจะสับสน
 *    component ไม่บังคับให้ เพราะข้อมูลมาจากฝั่งที่เรียกใช้ แต่เตือนไว้ใน console ตอนพัฒนา
 *
 * ⚠️ เส้นเชื่อมรับสีของ Phase ทางขวาของมัน ไม่ใช่ของตัวเอง
 *    อ่านได้จากภาพที่ผู้ใช้ส่งมา เส้นระหว่าง Phase 1 ที่เสร็จแล้วกับ Phase 2 ที่กำลังทำ
 *    เป็นสีของ Phase 2 เส้นจึงบอกว่า "กำลังจะไปถึงตรงไหน" ไม่ใช่ "ผ่านอะไรมาแล้ว"
 *    และเส้นต้องไม่ถูกอ่านออกเสียง
 *
 * ⚠️ ใช้กับงานที่มีขั้นย่อยเยอะเกินกว่าจะเรียงทีละขั้น
 *    ตลาดแนะนำว่าเกินประมาณ 7 ขั้นให้จัดกลุ่ม ของ ATS มี 20 ขั้นใน 4 Phase
 *    ขั้นย่อยที่อยู่บอกเป็นข้อความในบรรทัดคำอธิบาย ไม่ใช่ทำเป็นป้ายแยก
 *    20 ขั้นเรียงแถวเดียวบนจอกว้าง 360 ได้ขั้นละ 18 จุดภาพ ซึ่งใส่อะไรไม่ได้เลย
 */
import React from 'react';
import { Icon, type IconName } from '../Icon';
import { Tag, type TagFamily, type TagHierarchy } from '../Tag';
import styles from './Stepper.module.css';

/** สถานะของหนึ่ง Phase */
export type StepperPhaseStatus = 'complete' | 'current' | 'upcoming';

/** หนึ่ง Phase ในเส้นทาง */
export type StepperPhase = {
  /** ข้อความบนป้าย เช่น Phase 1 */
  label: string;
  /** ชื่อ Phase เช่น ออกแบบ */
  title: string;
  /** ขั้นย่อยที่อยู่ตอนนี้ เขียนเป็นข้อความ ใส่เลขขั้นในวงเล็บได้ */
  description?: string;
  /** วันที่ ไม่ส่งเท่ากับไม่แสดงบรรทัดนี้ */
  date?: string;
  status: StepperPhaseStatus;
};

export type StepperProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  /** Phase ทั้งหมดเรียงซ้ายไปขวา */
  phases: StepperPhase[];
  /** ชื่อของทั้งชุด ซ่อนจากสายตาแต่โปรแกรมอ่านหน้าจอได้ยิน */
  label?: string;
};

/** ชื่อที่อ่านออกเสียงของแต่ละสถานะ ต้องไม่ใช่ความหมายของรูปไอคอน */
export const STEPPER_STATUS_LABEL: Record<StepperPhaseStatus, string> = {
  complete: 'เสร็จแล้ว',
  current: 'กำลังทำอยู่',
  upcoming: 'ยังไม่ถึง',
};

const STATUS_ICON: Record<StepperPhaseStatus, IconName> = {
  complete: 'check',
  current: 'schedule',
  upcoming: 'close',
};

const STATUS_TAG: Record<StepperPhaseStatus, { family: TagFamily; hierarchy: TagHierarchy }> = {
  complete: { family: 'brand', hierarchy: 'primary' },
  current: { family: 'yellow', hierarchy: 'primary' },
  upcoming: { family: 'neutral', hierarchy: 'secondary' },
};

export const Stepper = React.forwardRef<HTMLElement, StepperProps>(function Stepper(
  { phases, label = 'ความคืบหน้า', className, ...rest },
  ref,
) {
  const headingId = React.useId();

  if (process.env.NODE_ENV !== 'production') {
    const currents = phases.filter((p) => p.status === 'current').length;
    if (currents > 1) {
      // eslint-disable-next-line no-console
      console.warn(
        `Stepper: มี status current ${currents} ตัว ต้องมีได้ขั้นเดียว ` +
          'เพราะ aria-current="step" มีได้ขั้นเดียวตามข้อกำหนด',
      );
    }
  }

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className={className ? `${styles.root} ${className}` : styles.root}
      {...rest}
    >
      <h3 id={headingId} className={styles.srOnly}>{label}</h3>
      <ol className={styles.list}>
        {phases.map((phase, i) => {
          const next = phases[i + 1];
          const tag = STATUS_TAG[phase.status];
          return (
            <li
              key={`${phase.label}-${i}`}
              className={styles.phase}
              aria-current={phase.status === 'current' ? 'step' : undefined}
            >
              <div className={styles.pillRow}>
                <Tag
                  shape="pill"
                  family={tag.family}
                  hierarchy={tag.hierarchy}
                  size="md"
                  className={phase.status === 'current' ? styles.currentPill : undefined}
                  rightIcon={<Icon name={STATUS_ICON[phase.status]} size="100%" />}
                >
                  {phase.label}
                </Tag>
                <span className={styles.srOnly}>{STEPPER_STATUS_LABEL[phase.status]}</span>
                {next ? (
                  <span className={styles.connector} data-next={next.status} role="presentation" />
                ) : null}
              </div>
              <div className={styles.text}>
                <strong className={styles.title}>{phase.title}</strong>
                {phase.description ? (
                  <span className={styles.description}>{phase.description}</span>
                ) : null}
                {phase.date ? <span className={styles.date}>{phase.date}</span> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
});

export default Stepper;
