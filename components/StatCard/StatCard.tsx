/**
 * StatCard Octopus Design System
 *
 * กล่องตัวเลขสรุปสำหรับหน้าภาพรวม บอกค่าเดียวที่สำคัญ พร้อมป้ายชื่อ หน่วย และจุดสีที่โยงไปยังกราฟ
 * ตรงกับ component `stat-card` ในไฟล์ออกแบบหน้า 31 Stat Card (node 12112:50)
 * ที่มาของทุกการตัดสินใจ docs/research/stat-card-component.md
 *
 * ⚠️ โครงสร้างเป็น dl dt dd ไม่ใช่ div ซ้อน div
 *    ป้ายชื่อกับตัวเลขเป็นคู่คำกับคำอธิบาย ถ้าใช้ div จะเสียความหมายทั้งคู่
 *    DNB Eufemia เป็นเจ้าเดียวที่เขียนข้อนี้ไว้ชัด และเป็นเหตุผลหลักที่ทำเป็น component กลาง
 *    แทนที่จะปล่อยให้แต่ละโปรเจกต์ประกอบเอง เพราะที่ผ่านมาทั้งสองโปรเจกต์ใช้ div
 *
 * ⚠️ จุดสีต้องเป็นสีชุดข้อมูลเดียวกับกราฟที่อยู่ในหน้าเดียวกัน
 *    prop `series` รับ 1 ถึง 6 ซึ่งตรงกับ chart/color/series-1 ถึง series-6
 *    ห้ามส่งสีมาเอง ถ้าต้องการสีที่เจ็ดต้องขอ token เพิ่มก่อน
 *    จุดสีซ่อนจากโปรแกรมอ่านหน้าจอ เพราะความหมายอยู่ที่ป้ายชื่อ
 *    และห้ามใช้สีเป็นทางเดียวในการโยงกล่องกับกราฟ ป้ายชื่อต้องตรงกับ legend ของกราฟ
 *
 * ⚠️ แบบกดได้รับเฉพาะ `href` ไม่มี onClick
 *    เพราะ dl อยู่ใน button ไม่ได้ตามข้อกำหนดของ HTML (button รับได้แค่ phrasing content)
 *    ส่วน a รับ flow content ได้ จึงครอบ dl ได้ถูกต้อง
 *    ถ้าต้องการให้กดแล้วทำอย่างอื่นที่ไม่ใช่ไปหน้าอื่น ให้ใช้ปุ่มแยกข้างกล่อง ไม่ใช่ทำทั้งกล่องให้กด
 *
 * ⚠️ ไม่มีแนวโน้มขึ้นลงในรุ่นนี้ (ตัดสิน 2026-12-17)
 *    ตอนเพิ่มต้องไม่ใช้สีเป็นทางเดียวในการบอกทิศทาง ต้องมีเครื่องหมายบวกลบด้วย
 *
 * ⚠️ ค่าที่ยังโหลดไม่เสร็จ อย่าส่ง 0 มา เพราะ 0 เป็นค่าจริงที่มีความหมาย
 *    ให้ฝั่งที่เรียกใช้แสดงสถานะกำลังโหลดแทน component นี้ไม่มีสถานะโหลด
 */
import React from 'react';
import styles from './StatCard.module.css';

/** ลำดับชุดข้อมูลของกราฟ ตรงกับ chart/color/series-1 ถึง series-6 */
export type StatCardSeries = 1 | 2 | 3 | 4 | 5 | 6;

/** จำนวนสีชุดข้อมูลที่ระบบมี ขอเพิ่มก่อนถ้าต้องใช้มากกว่านี้ */
export const STAT_CARD_MAX_SERIES = 6;

const SERIES_CLASS: Record<StatCardSeries, string> = {
  1: styles.series1,
  2: styles.series2,
  3: styles.series3,
  4: styles.series4,
  5: styles.series5,
  6: styles.series6,
};

export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** ป้ายชื่อว่าตัวเลขนี้คือค่าอะไร ถ้ามีกราฟในหน้าเดียวกัน ต้องใช้ชื่อเดียวกับ legend ของกราฟ */
  label: string;
  /** ตัวเลขที่ต้องการเน้น จัดรูปแบบมาให้เรียบร้อยก่อนส่ง เช่นใส่เครื่องหมายคั่นหลักพันแล้ว */
  value: React.ReactNode;
  /** หน่วยท้ายตัวเลข เช่น ข่าว ครั้ง คน ไม่ใส่ก็ได้ */
  unit?: string;
  /**
   * ลำดับชุดข้อมูลของกราฟที่กล่องนี้แทน ใส่เมื่อมีกราฟอยู่ในหน้าเดียวกันเท่านั้น
   * ไม่ใส่คือไม่มีจุดสี
   */
  series?: StatCardSeries;
  /** ใส่เมื่อกดแล้วพาไปหน้าอื่น กล่องจะกลายเป็นลิงก์ที่เข้าถึงด้วยแป้นพิมพ์ได้ */
  href?: string;
  /**
   * ชื่อที่โปรแกรมอ่านหน้าจออ่านแทนเนื้อในลิงก์ ใช้คู่กับ `href`
   * ควรบอกปลายทางให้ชัด เช่น ดูรายงานข่าวที่สร้างทั้งหมด
   */
  linkLabel?: string;
}

/**
 * @example
 * <StatCard label="ข่าวที่สร้าง" value="1,284" unit="ข่าว" />
 * <StatCard label="ยอดวิว" value="86,420" unit="ครั้ง" series={1} />
 * <StatCard label="แอปที่ขึ้นแล้ว" value="12" unit="แอป" href="/apps" linkLabel="ดูรายการแอปทั้งหมด" />
 */
export function StatCard({
  label,
  value,
  unit,
  series,
  href,
  linkLabel,
  className,
  ...rest
}: StatCardProps) {
  if (process.env.NODE_ENV !== 'production' && series !== undefined) {
    if (!Number.isInteger(series) || series < 1 || series > STAT_CARD_MAX_SERIES) {
      // eslint-disable-next-line no-console
      console.warn(`StatCard: series ต้องเป็น 1 ถึง ${STAT_CARD_MAX_SERIES} ได้รับ ${String(series)}`);
    }
  }

  const list = (
    <dl className={[styles.root, series ? SERIES_CLASS[series] : null, href ? null : className]
      .filter(Boolean).join(' ')}
    >
      <dt className={styles.label}>
        {series ? <span className={styles.dot} aria-hidden="true" /> : null}
        {label}
      </dt>
      <dd className={styles.valueRow}>
        <span className={styles.value}>{value}</span>
        {unit ? <span className={styles.unit}>{unit}</span> : null}
      </dd>
    </dl>
  );

  if (href) {
    return (
      <a
        className={[styles.link, className].filter(Boolean).join(' ')}
        href={href}
        aria-label={linkLabel}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {list}
      </a>
    );
  }

  return React.cloneElement(list, rest as React.HTMLAttributes<HTMLElement>);
}

export default StatCard;
