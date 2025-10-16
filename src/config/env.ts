export const config = {
  DB_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET || "SUPER_SECRET_KEY",
  PORT: Number(process.env.PORT) || 3000,
};
