import "dotenv/config";

// อ่านค่า environment variable ที่จำเป็น ถ้าไม่มีให้หยุดทำงานตั้งแต่เริ่มต้น
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name} (ดูตัวอย่างใน .env.example)`);
  }
  return value;
}

export interface AppEnv {
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  clientUrl: string;
}

export const env: AppEnv = {
  port: Number(process.env["PORT"] ?? 3000),
  databaseUrl: requireEnv("DATABASE_URL"),
  jwtSecret: requireEnv("JWT_SECRET"),
  clientUrl: process.env["CLIENT_URL"] ?? "http://localhost:5173",
};
