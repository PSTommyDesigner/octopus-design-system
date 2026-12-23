# Table

ตารางข้อมูลของโปรดักต์ ตรงกับชุดที่ลงท้ายด้วย `-table-cell` ใน Figma หน้า **30 Table**
รับข้อมูลเป็น array แล้วกำหนดคอลัมน์ด้วย config ไม่ต้องเขียนแถวเอง

ใช้ token จาก `tokens/scale/table.mjs` ความสูงแถวไม่มี token โดยตั้งใจ เซลสูงตามเนื้อหา ตั้งแต่ 40 ถึง 70

## Props ของตาราง

| Prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `columns` | TableColumn[] | ต้องใส่ | นิยามคอลัมน์ |
| `data` | T[] | ต้องใส่ | ข้อมูลหนึ่งแถวต่อหนึ่งตัว |
| `getRowId` | (row, i) => string | ต้องใส่ | คืนรหัสที่ไม่ซ้ำของแถว |
| `caption` | ReactNode | ไม่มี | บอกว่าตารางนี้คืออะไร อ่านก่อนตาราง |
| `captionHidden` | boolean | `false` | ซ่อน caption จากสายตา แต่โปรแกรมอ่านหน้าจอยังอ่าน |
| `scrollRegionLabel` | string | ไม่มี | ใส่เมื่อไม่มี caption เพื่อให้กรอบที่เลื่อนได้มีชื่อ |
| `emptyMessage` | ReactNode | มีค่าในตัว | ข้อความตอนไม่มีข้อมูล |
| `zebra` | boolean | `false` | สลับสีพื้นแถว |
| `stickyHeader` | boolean | `false` | ตรึงแถวหัวตารางตอนเลื่อนลง |
| `selectable` | boolean | `false` | เปิดช่องติ๊กเลือกแถว ใช้ `Checkbox` ขนาด sm |
| `selectedIds` / `defaultSelectedIds` | string[] | ไม่มี | แถวที่เลือก แบบคุมเอง หรือปล่อยให้ component คุม |
| `onSelectionChange` | (ids) => void | ไม่มี | เรียกเมื่อการเลือกเปลี่ยน |
| `selectAllLabel` | string | มีค่าในตัว | ชื่อช่องติ๊กเลือกทุกแถว |
| `getRowSelectLabel` | (row, i) => string | ไม่มี | ชื่อช่องติ๊กรายแถว ควรใส่ให้บอกว่าแถวไหน |
| `isRowDisabled` | (row, i) => boolean | ไม่มี | ปิดใช้งานแถว |
| `sort` / `onSortChange` | TableSort / fn | ไม่มี | การเรียงลำดับ วนเป็น ไม่เรียง น้อยไปมาก มากไปน้อย |

## Props ของคอลัมน์

| Prop | ชนิด | คำอธิบาย |
|---|---|---|
| `id` | string | ชื่อเรียกคอลัมน์ ใช้อ้างตอนเรียงและเป็น key |
| `header` | ReactNode | ข้อความหัวคอลัมน์ |
| `accessor` | (row, i) => ReactNode | ค่าหลักในเซล |
| `supporting` | (row, i) => ReactNode | บรรทัดรองใต้ค่าหลัก **ไม่ถูกเรียกถ้าใส่ `render`** |
| `render` | (row, i) => ReactNode | วาดเนื้อในเซลเอง ใช้กับเซลผสม เช่น `Badge` `Tag` `ProgressBar` |
| `variant` | text number currency index date link icon action custom | ชนิดเซล มีผลกับตัวอักษรและสี |
| `align` | start center end | ค่าตั้งต้นตามกฎการจัดชิด |
| `inline` | boolean | จัดลูกในเซลเรียงแถวเดียว |
| `width` | string | ความกว้างคอลัมน์ |
| `sortable` | boolean | เปิดปุ่มเรียงที่หัวคอลัมน์ |
| `rowHeader` | boolean | ใช้ `th scope="row"` ควรมีคอลัมน์เดียวต่อตาราง |
| `stretchToRow` | boolean | ยืดพื้นที่กดของลิงก์ในเซลให้คลุมทั้งแถว |

## ตัวอย่าง

```tsx
<Table<Reporter>
  caption="นักข่าวและยอดดู"
  data={rows}
  getRowId={(r) => r.id}
  columns={[
    { id: 'name', header: 'ชื่อ', rowHeader: true, accessor: (r) => r.name, supporting: (r) => r.position },
    { id: 'views', header: 'ยอดดู', accessor: (r) => r.views.toLocaleString('th-TH'), variant: 'number', sortable: true },
  ]}
/>
```

## กดได้ทั้งแถว (เพิ่ม 2026-11-27)

ใส่ `stretchToRow: true` ที่คอลัมน์ที่มีลิงก์อยู่แล้ว พื้นที่กดของลิงก์จะยืดคลุมทั้งแถว

```tsx
{
  id: 'name',
  header: 'ชื่อ',
  rowHeader: true,
  stretchToRow: true,
  render: (r) => <LinkButton size="sm" href={`/reporter/${r.id}`}>{r.name}</LinkButton>,
}
```

สิ่งที่กดได้คือลิงก์จริง ไม่ใช่ตัวแถว คีย์บอร์ดจึงใช้ได้เอง คลิกขวาเปิดแท็บใหม่ได้ และโปรแกรมอ่านหน้าจอได้ลิงก์จริง
มาจากข้อเสนอ candidate `table-row-click` ของ AI Adoption Tracker ผู้ใช้เลือกแบบนี้เมื่อ 2026-11-27

- เซลนั้นต้องมีลิงก์หรือปุ่มจริงข้างใน ข้อความเปล่าใช้ไม่ได้
- ใส่ได้คอลัมน์เดียวต่อตาราง ใส่เกินจะขึ้นคำเตือนตอนพัฒนา
- แถวที่ปิดใช้งานด้วย `isRowDisabled` ไม่ยืด
- ของที่กดได้ในเซลอื่นยังกดได้ตามปกติ

## ข้อควรระวัง

1. **ห้ามใช้ `div` สวมรอยเป็นตาราง** ต้องเป็น `table` `thead` `tbody` `th` `td` จริง
2. **ห้ามตั้งความสูงแถวตายตัว** เซลสูงตามเนื้อหา
3. **ห้ามใส่ตัวจับการกดที่ `tr` เอง** ถ้าอยากให้กดได้ทั้งแถวใช้ `stretchToRow`
4. **`stretchToRow` ทำให้คัดลอกข้อความในแถวไม่ได้** เพราะพื้นที่กดคลุมทับข้อความ ตารางที่ต้องคัดลอกค่าอย่าเปิด
5. **`render` กับ `supporting` ใช้ร่วมกันไม่ได้** ถ้าใส่ `render` บรรทัดรองจะไม่ถูกเรียก คอลัมน์ที่ต้องมีทั้งลิงก์และบรรทัดรองจึงยังทำไม่ได้ (งานค้าง 2026-11-27)
6. **ระยะขอบในเซลมีค่าเดียว** คือ 12 ทุกด้าน ระบบยังไม่มี token ความหนาแน่น
