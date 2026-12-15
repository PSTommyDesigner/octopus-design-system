/**
 * ตั้งค่า build ของ package (Vite โหมด library) เพิ่ม 2026-11-30 ตามแผนทำ Octopus ให้เป็น library ขั้นที่ 2
 *
 * ออกเป็น ES module อย่างเดียว เพราะ package.json ตั้ง type: module อยู่แล้ว
 * และโปรเจกต์ที่ใช้ทั้งหมดเป็น bundler สมัยใหม่ (Next.js กับ Vite) ไม่ต้องมี CommonJS
 *
 * ⚠️ preserveModules เปิดไว้ เพื่อให้ dist มีโครงโฟลเดอร์เหมือนซอร์ส
 *    ทางย่อย octopus-design-system/components/Table จึงชี้ไปที่ dist/components/Table/index.js ได้
 *    และ bundler ของโปรเจกต์ตัดโค้ดที่ไม่ได้ใช้ทิ้งได้จริง
 *
 * ⚠️ react react-dom และ jsx runtime เป็น external ห้ามรวมเข้ามาในแพ็กเกจ
 *    ไม่งั้นโปรเจกต์ที่ใช้จะมี React สองชุดแล้ว hook พัง
 *
 * ⚠️ CSS Modules ถูกรวบเป็นไฟล์เดียวที่ dist/styles.css โปรเจกต์ที่ใช้ต้อง import เอง
 *    ชื่อคลาสใช้สูตรเดียวกับตอน dev เพื่อให้เทียบปัญหาข้ามสองฝั่งได้ง่าย
 */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { readdirSync, existsSync, copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const COMPONENTS = readdirSync('components', { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(resolve('components', d.name, 'index.ts')))
  .map((d) => d.name)
  .sort()

const entry: Record<string, string> = { index: resolve('index.ts') }
for (const name of COMPONENTS) entry[`components/${name}/index`] = resolve('components', name, 'index.ts')

// คัดลอก CSS ของ token ที่ Style Dictionary สร้างไว้เข้า dist ให้ครบในที่เดียว
// ไม่ import เข้า bundle เพราะ token เป็นตัวแปรส่วนกลาง โปรเจกต์ควรโหลดครั้งเดียว ไม่ใช่ติดมากับทุก component
const copyTokens = {
  name: 'otpds-copy-tokens',
  closeBundle() {
    mkdirSync('dist', { recursive: true })
    copyFileSync('tokens/output/css/variables.css', 'dist/tokens.css')
    copyFileSync('tokens/output/css/typography.css', 'dist/typography.css')
  },
}

export default defineConfig({
  plugins: [
    react(),
    dts({ include: ['index.ts', 'components/**/*.ts', 'components/**/*.tsx', 'types/**/*.d.ts'], exclude: ['**/*.stories.tsx'] }),
    copyTokens,
  ],
  css: { modules: { generateScopedName: '_[local]_[hash:base64:5]' } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: { entry, formats: ['es'] },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      output: {
        preserveModules: true,
        preserveModulesRoot: '.',
        entryFileNames: '[name].js',
        assetFileNames: (info) => (info.names?.[0]?.endsWith('.css') ? 'styles.css' : '[name][extname]'),
      },
    },
  },
})
