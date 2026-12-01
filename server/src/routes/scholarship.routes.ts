import { Router } from "express";
import {
  createScholarship,
  deleteScholarship,
  getFilterOptions,
  getScholarship,
  listMyScholarships,
  listScholarships,
  updateScholarship,
} from "../controllers/scholarship.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();

// Public (Read)
router.get("/", listScholarships);
router.get("/filters", getFilterOptions);
// ต้องอยู่ก่อน "/:id" ไม่งั้น "mine" จะถูกมองเป็น id
router.get("/mine", requireAuth, listMyScholarships);
router.get("/:id", getScholarship);

// ต้อง login (Create / Update / Delete)
router.post("/", requireAuth, createScholarship);
router.put("/:id", requireAuth, updateScholarship);
router.delete("/:id", requireAuth, deleteScholarship);

export default router;
