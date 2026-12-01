import { z } from "zod";

export const signUpSchema = z
  .object({
    username: z
      .string({ error: "กรุณาระบุ username" })
      .trim()
      .min(3, "username ต้องมี 3-30 ตัวอักษร")
      .max(30, "username ต้องมี 3-30 ตัวอักษร")
      .regex(/^[a-zA-Z0-9_]+$/, "username ใช้ได้เฉพาะ a-z, 0-9 และ _"),
    email: z
      .string({ error: "กรุณาระบุ email" })
      .trim()
      .toLowerCase()
      .pipe(z.email("รูปแบบ email ไม่ถูกต้อง (เช่น user@example.com)")),
    password: z
      .string({ error: "กรุณาระบุรหัสผ่าน" })
      .min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร")
      .max(72, "รหัสผ่านยาวเกินไป"),
    confirmPassword: z.string({ error: "กรุณายืนยันรหัสผ่าน" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน",
    path: ["confirmPassword"],
  });

export const signInSchema = z.object({
  email: z.string({ error: "กรุณาระบุ email" }).trim().toLowerCase().min(1, "กรุณาระบุ email"),
  password: z.string({ error: "กรุณาระบุรหัสผ่าน" }).min(1, "กรุณาระบุรหัสผ่าน"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
