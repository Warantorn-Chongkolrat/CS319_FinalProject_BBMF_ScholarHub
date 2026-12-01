// รูปแบบ response กลางของทุก endpoint: { success, message, data }
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// ข้อมูลผู้ใช้ที่ฝังอยู่ใน JWT
export interface AuthPayload {
  userId: number;
  username: string;
}

// ข้อมูลผู้ใช้ที่ส่งกลับไปให้ client (ไม่มี passwordHash)
export interface PublicUser {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

export interface FilterOptions {
  countries: string[];
  fields: string[];
}
