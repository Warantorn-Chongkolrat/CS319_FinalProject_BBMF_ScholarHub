import { Router } from "express";
import authRoutes from "./auth.routes";
import scholarshipRoutes from "./scholarship.routes";

/*
  Auth
    POST   /api/auth/signup            สมัครสมาชิก
    POST   /api/auth/signin            เข้าสู่ระบบ
    GET    /api/auth/me                ข้อมูลผู้ใช้ที่ login (ต้องมี token)
  Scholarships
    GET    /api/scholarships           รายการทุน + filter (Read)
    GET    /api/scholarships/filters   ตัวเลือกประเทศ/สาขา
    GET    /api/scholarships/mine      โพสต์ของฉัน (ต้องมี token)
    GET    /api/scholarships/:id       รายละเอียดทุน (Read)
    POST   /api/scholarships           โพสต์ทุนใหม่ (Create)
    PUT    /api/scholarships/:id       แก้ไขโพสต์ (Update, เฉพาะเจ้าของ)
    DELETE /api/scholarships/:id       ลบโพสต์ (Delete, เฉพาะเจ้าของ)
*/
const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "Scholarship Hub API is running" });
});
router.use("/auth", authRoutes);
router.use("/scholarships", scholarshipRoutes);

export default router;
