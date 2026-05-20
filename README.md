# Surgery Tracker

ระบบบันทึกเคสผ่าตัด พัฒนาด้วย React, Vite และ Tailwind CSS

## วิธีการรันโปรเจค (Local Development)

1. **ติดตั้ง Dependencies:**
   ```bash
   npm install
   ```

2. **เริ่มรันโปรเจค:**
   ```bash
   npm run dev
   ```
   เปิด Browser ไปที่ `http://localhost:5173`

## การ Deploy บน Vercel

1. Push โค้ดขึ้น GitHub/GitLab/Bitbucket
2. เชื่อมต่อ Repository กับ Vercel
3. Vercel จะตรวจพบว่าเป็นโปรเจค Vite โดยอัตโนมัติ
4. กด **Deploy**

**หมายเหตุ:** ข้อมูลจะถูกเก็บไว้ใน `localStorage` ของ Browser หากต้องการเก็บข้อมูลถาวรแนะนำให้เชื่อมต่อกับ Database เช่น Supabase