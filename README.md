# 🎓 Scholarship Hub

ศูนย์รวมข้อมูลทุนการศึกษา (CS319 Final Project, หัวข้อ Community & Social Impact)
ผู้ใช้ค้นหาทุนด้วยตัวกรอง ประเทศ / ระดับการศึกษา / สาขาวิชา / ประเภททุน, bookmark ทุนที่สนใจ
และโพสต์ทุนเพื่อแบ่งปันให้ชุมชน พร้อมแก้ไข/ลบโพสต์ของตัวเองได้ (Full CRUD)

## Tech Stack

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend (`client/`) | Vite, React 19 + TypeScript, React Router v7, Zustand (Client State), TanStack Query (Server Cache), Tailwind CSS v4 + DaisyUI v5, Zod |
| Backend (`server/`) | Node.js, Express 5 + TypeScript, cors, dotenv, express.json(), Zod, JWT + bcrypt |
| Database | PostgreSQL (Supabase) ผ่าน Prisma ORM 7 (Migrate, Client, Studio) |

## โครงสร้างโปรเจกต์

```
scholarhub/
├── client/                     # Frontend (Decoupled SPA)
│   └── src/
│       ├── components/         # UI ที่ใช้ร่วมกัน: Layout, Navbar, Skeletons, ErrorAlert, ConfirmDialog ...
│       ├── features/
│       │   ├── auth/           # api.ts, hooks.ts (useSignIn/useSignUp), schema.ts, components/
│       │   └── scholarships/   # api.ts, hooks.ts (TanStack Query), schema.ts, constants.ts, components/
│       ├── stores/             # Zustand: authStore, bookmarkStore (persist), filterStore, toastStore
│       ├── pages/              # หน้าเว็บ 9 หน้า + 404
│       ├── router/             # React Router v7
│       ├── hooks/ lib/ types/
│       └── main.tsx
└── server/                     # Backend REST API
    ├── prisma/                 # schema.prisma, migrations/, seed.ts (44 ทุน)
    ├── prisma.config.ts
    └── src/
        ├── config/             # env.ts
        ├── controllers/        # auth.controller.ts, scholarship.controller.ts
        ├── routes/             # auth.routes.ts, scholarship.routes.ts, index.ts
        ├── middlewares/        # requireAuth, errorHandler, notFoundHandler
        ├── validators/         # Zod schemas
        ├── lib/ types/ utils/
        ├── app.ts
        └── server.ts
```

## State Management (Dual-State)

- **Zustand** เก็บเฉพาะ Client State: session ผู้ใช้ (persist), **Bookmarks เก็บเป็น scholarship id** (persist ลง localStorage), ตัวกรองหน้าค้นหา, toast
- **TanStack Query** ดูแลข้อมูลทั้งหมดจาก Database (รายการทุน, รายละเอียด, โพสต์ของฉัน, ตัวเลือก filter)
  หลัง Create/Update/Delete เรียก `queryClient.invalidateQueries({ queryKey: ['scholarships'] })` ทำให้ทุกหน้าอัปเดตทันที (Zero-Refresh)

## REST API

ทุก response มีรูปแบบ `{ success, message, data }`

| Method | Endpoint | คำอธิบาย | Auth | Status |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/signup` | สมัครสมาชิก | – | 201 / 400 / 409 |
| POST | `/api/auth/signin` | เข้าสู่ระบบ | – | 200 / 400 / 401 |
| GET | `/api/auth/me` | ข้อมูลผู้ใช้ปัจจุบัน | ✔ | 200 / 401 |
| GET | `/api/scholarships` | รายการทุน (`search, country, field, level, fundingType, status, sort, ids`) | – | 200 / 400 |
| GET | `/api/scholarships/filters` | ตัวเลือกประเทศ/สาขาที่มีใน DB | – | 200 |
| GET | `/api/scholarships/mine` | โพสต์ของฉัน | ✔ | 200 / 401 |
| GET | `/api/scholarships/:id` | รายละเอียดทุน | – | 200 / 400 / 404 |
| POST | `/api/scholarships` | โพสต์ทุนใหม่ | ✔ | 201 / 400 / 401 |
| PUT | `/api/scholarships/:id` | แก้ไขโพสต์ (เฉพาะเจ้าของ) | ✔ | 200 / 400 / 401 / 403 / 404 |
| DELETE | `/api/scholarships/:id` | ลบโพสต์ (เฉพาะเจ้าของ) | ✔ | 200 / 401 / 403 / 404 |

## วิธีรัน

ต้องมี Node.js 20+

### 1) Backend

```bash
cd server
npm install
cp .env.example .env        # แล้วใส่รหัสผ่าน Supabase แทน [YOUR-PASSWORD] และตั้ง JWT_SECRET
npx prisma migrate deploy   # สร้างตารางตาม prisma/migrations
npx prisma db seed          # ใส่ข้อมูลตัวอย่าง (ผู้ใช้ 2 คน + ทุน 44 ทุน)
npm run dev                 # http://localhost:3000/api
```

ดูข้อมูลใน DB: `npx prisma studio`

### 2) Frontend

```bash
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3000/api
npm run dev                 # http://localhost:5173
```

### บัญชีทดสอบ (จาก seed.ts)

| Email | Password | หมายเหตุ |
| --- | --- | --- |
| demo@scholarhub.dev | Demo1234! | มีโพสต์ 4 ทุน ใช้ทดสอบ My Posts |
| admin@scholarhub.dev | Admin1234! | เจ้าของทุนตัวอย่าง 40 ทุน |

## หมายเหตุ

- ข้อมูลทุนใน seed เป็นข้อมูลตัวอย่างเพื่อการศึกษา ควรตรวจสอบรายละเอียดล่าสุดกับเว็บไซต์ผู้ให้ทุน
- ก่อนบีบอัดไฟล์ส่งงาน ให้ลบ `node_modules/` และ `dist/` ออก และอย่าใส่ไฟล์ `.env`
