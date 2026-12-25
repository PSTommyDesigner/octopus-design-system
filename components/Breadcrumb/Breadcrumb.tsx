/**
 * Breadcrumb Octopus Design System
 *
 * เส้นทางหน้า บอกว่าตอนนี้อยู่ไหนในลำดับชั้นของเว็บ และให้กดกลับขึ้นชั้นบนได้
 * ตรงกับ component `breadcrumb` ในไฟล์ออกแบบหน้า 27 Breadcrumb
 * ที่มาของทุกการตัดสินใจ docs/research/breadcrumb-component.md
 *
 * ⚠️ โครงสร้างเป็น nav ที่มีชื่อ ครอบ ol และ li ไม่ใช่ div คั่นด้วยขีด
 *    ทุกเจ้าในตลาดตรงกันข้อนี้ ถ้าเขียนเป็นข้อความเปล่าคั่นด้วยลูกศร
 *    โครงสร้างจะมีแต่ในสายตา เครื่องมือช่วยเหลือมองไม่เห็นเลย
 *    ต้องเป็น ol ไม่ใช่ ul เพราะลำดับมีความหมาย และโปรแกรมอ่านหน้าจอจะบอกจำนวนชั้นให้ด้วย
 *    nav ต้องมี aria-label เสมอ เพราะหน้าหนึ่งมักมี nav มากกว่าหนึ่งตัว เมนูหลักก็เป็น nav
 *
 * ⚠️ ชั้นสุดท้ายไม่ใช่ลิงก์ เป็น span ที่มี aria-current="page"
 *    ระบบของ W3C เลือกทำเป็นลิงก์ แต่เราไม่ทำตาม เพราะลิงก์ที่กดแล้วไปหน้าเดิม
 *    เป็นการหลอกคนใช้ หลักเดียวกับที่ถอดปุ่มที่กดแล้วไม่เกิดอะไรขึ้นออกจากหน้าทะเบียน candidate
 *
 * ⚠️ ตัวคั่นต้องไม่ถูกอ่านออกเสียง จึงปิดด้วย aria-hidden
 *    และตัวคั่นอยู่ "นำหน้า" แต่ละชั้น ไม่ใช่วางแยกระหว่างชั้น
 *    โครงเดียวกับในไฟล์ออกแบบ ทำให้เพิ่มลดชั้นแล้วตัวคั่นมาเองถูกตำแหน่งเสมอ
 *
 * ⚠️ ชื่อยาวตัดด้วย CSS ไม่ใช่ตัดสตริงในโค้ด
 *    ถ้าตัดสตริงแล้วต่อจุดไข่ปลาเอง ชื่อเต็มจะหายไปจริง โปรแกรมอ่านหน้าจอจะได้ชื่อที่ถูกตัด
 *    ตัดด้วย CSS ข้อความเต็มยังอยู่ใน DOM และใส่ title ให้ดูชื่อเต็มได้เมื่อชี้
 *    ⚠️ ตัดเฉพาะชั้นปัจจุบันชั้นเดียว ชั้นที่กดได้ไม่ตัดเลย
 *       ถ้าปล่อยให้ทุกชั้นหดพร้อมกัน แม้แต่ชื่อสั้น ๆ ก็โดนตัด ซึ่งงานวิจัยห้ามไว้
 *       เส้นทางที่ยาวเกินกรอบแก้ด้วย maxItems ซึ่งตัดชั้นกลางทิ้งทั้งชั้น
 *    ⚠️ ยังใช้ title ของเบราว์เซอร์ ไม่ใช่ Tooltip ของระบบ เพราะการพ่วง Tooltip ทุกชั้น
 *       จะลากขอบเขตยาวออกไปมาก ถ้าต้องการของจริงให้เปิดเป็นข้อเสนอแยก
 *
 * ⚠️ จอแคบตัดชั้นกลางทิ้ง ห้ามตัดชั้นแรกและห้ามตัดชั้นปัจจุบัน
 *    สองชั้นนั้นคือทางออกที่คนใช้จริง และห้ามซ่อน breadcrumb ทั้งแถบบนมือถือ
 *    เพราะบนจอเล็กคนยิ่งต้องการรู้ว่าตัวเองอยู่ไหน
 *    รอบนี้ชั้นที่ถูกตัดหายไปเฉย ๆ ยังไม่มีปุ่มกางดู เพราะต้องใช้ Dropdown ซึ่งขยายขอบเขตมาก
 */
import React from 'react';
import { Icon, type IconName } from '../Icon';
import { LinkButton } from '../LinkButton';
import styles from './Breadcrumb.module.css';

/** หนึ่งชั้นในเส้นทาง ตัวสุดท้ายของ items คือหน้าปัจจุบันเสมอ */
export type BreadcrumbItem = {
  /** ข้อความที่แสดง */
  label: string;
  /** ปลายทาง ไม่ส่งเท่ากับเป็นข้อความที่กดไม่ได้ ชั้นสุดท้ายไม่ต้องส่ง */
  href?: string;
  /** ไอคอนนำหน้าข้อความ ใช้กับชั้นแรกที่เป็นหน้าหลัก เช่น home */
  icon?: IconName;
};

export type BreadcrumbProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  /** ชั้นทั้งหมดเรียงจากบนลงล่าง ตัวสุดท้ายคือหน้าปัจจุบัน */
  items: BreadcrumbItem[];
  /** เกินกี่ชั้นจึงตัดกลางทิ้ง นับรวมชั้นแรกและชั้นปัจจุบัน ต่ำกว่า 3 จะไม่ตัดเพราะไม่มีชั้นกลางให้ตัด */
  maxItems?: number;
  /** ชื่อของจุดสังเกต ต้องต่างจาก nav อื่นในหน้าเดียวกัน */
  label?: string;
};

/** ค่าเริ่มต้นของจำนวนชั้นก่อนตัดกลาง */
export const BREADCRUMB_DEFAULT_MAX_ITEMS = 4;

const ELLIPSIS = Symbol('breadcrumb-ellipsis');
type Slot = BreadcrumbItem | typeof ELLIPSIS;

/**
 * ตัดชั้นกลางทิ้งเมื่อเกินจำนวนที่กำหนด เหลือชั้นแรก จุดไข่ปลา แล้วชั้นท้าย ๆ
 * ชั้นแรกกับชั้นปัจจุบันไม่มีวันถูกตัด เพราะเป็นทางออกที่คนใช้จริง
 */
export function collapseItems(items: BreadcrumbItem[], maxItems: number): Slot[] {
  if (maxItems < 3 || items.length <= maxItems) return items;
  const tail = items.slice(items.length - (maxItems - 2));
  return [items[0], ELLIPSIS, ...tail];
}

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, maxItems = BREADCRUMB_DEFAULT_MAX_ITEMS, label = 'เส้นทางหน้า', className, ...rest },
  ref,
) {
  const slots = collapseItems(items, maxItems);
  return (
    <nav
      ref={ref}
      aria-label={label}
      className={className ? `${styles.nav} ${className}` : styles.nav}
      {...rest}
    >
      <ol className={styles.list}>
        {slots.map((slot, i) => {
          const sep =
            i > 0 ? (
              <span className={styles.separator} aria-hidden="true">
                <Icon name="arrow-right" size="100%" />
              </span>
            ) : null;

          if (slot === ELLIPSIS) {
            return (
              <li key="ellipsis" className={styles.item}>
                {sep}
                <span className={styles.ellipsis} aria-hidden="true">…</span>
                <span className={styles.srOnly}>ชั้นที่ซ่อนไว้</span>
              </li>
            );
          }

          const isLast = i === slots.length - 1;
          return (
            <li key={`${slot.label}-${i}`} className={styles.item}>
              {sep}
              {slot.href !== undefined && !isLast ? (
                <LinkButton
                  href={slot.href}
                  family="brand"
                  size="md"
                  leftIcon={slot.icon}
                  className={styles.link}
                >
                  {slot.label}
                </LinkButton>
              ) : (
                <span className={styles.current} aria-current="page" title={slot.label}>
                  {slot.icon ? (
                    <span className={styles.currentIcon} aria-hidden="true">
                      <Icon name={slot.icon} size="100%" />
                    </span>
                  ) : null}
                  <span className={styles.currentText}>{slot.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

export default Breadcrumb;
