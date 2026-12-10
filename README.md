# ARAYA Herbal Soap

ร้านค้าออนไลน์ (React + Vite) พร้อมเข้าสู่ระบบด้วย Google และโหมดแอดมิน

## สิทธิ์แอดมิน

โหมดแอดมิน **ปุ่มจะแสดงและใช้งานได้เฉพาะ** เมื่อเข้าสู่ระบบด้วย Google ด้วยอีเมลต่อไปนี้เท่านั้น
คนอื่น (รวมถึงสมาชิกที่สมัครด้วยรหัสผ่าน) จะไม่เห็นปุ่มแอดมินเลย

- araya42553@gmail.com
- tassanaitongyong99@gmail.com

รายชื่ออยู่ใน `ADMIN_EMAILS` ที่ `src/utils/shopLogic.ts`

## ตั้งค่า Google Login (ทำครั้งเดียว)

1. เข้า [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials)
2. **Create credentials → OAuth client ID** → Application type: **Web application**
   (ถ้าถูกถามให้ตั้ง OAuth consent screen ให้เลือก External แล้วกรอกชื่อแอป/อีเมล)
3. ที่ **Authorized JavaScript origins** ใส่ `https://<ชื่อ-GitHub-ของคุณ>.github.io`
   (ใส่เฉพาะโดเมน ห้ามมี `/test2/` ต่อท้าย) และถ้าจะทดสอบในเครื่องให้เพิ่ม `http://localhost:3000`
4. คัดลอก **Client ID**
5. ที่ GitHub repo → **Settings → Secrets and variables → Actions → Variables → New repository variable**
   ชื่อ `GOOGLE_CLIENT_ID` ค่าคือ Client ID ที่คัดลอกมา
6. ถ้า OAuth consent screen ยังเป็นโหมด *Testing* ให้เพิ่มอีเมลแอดมินทั้งสองเป็น **Test users**
   (หรือกด Publish app เพื่อให้ทุกคนล็อกอินได้)

> Client ID ไม่ใช่ความลับ ใส่ใน repo สาธารณะได้

## Deploy ขึ้น GitHub Pages

1. Settings → **Pages** → Source: **GitHub Actions**
2. push ขึ้นสาขา `main` ระบบจะ build และ deploy ให้อัตโนมัติ (`.github/workflows/deploy.yml`)
3. เว็บจะอยู่ที่ `https://<ชื่อ-GitHub>.github.io/test2/`
   (ถ้าเปลี่ยนชื่อ repo ให้แก้ `base` ใน `vite.config.ts` ให้ตรงกับชื่อ repo)

## รันในเครื่อง

```
npm install
cp .env.example .env.local   # แล้วใส่ Client ID
npm run dev
```
