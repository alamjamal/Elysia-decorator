import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "./env";
import { userTable } from "../modules/users/user.table";
import { otpTable } from "../modules/users/otp.table";

// Combine all tables into schema object
const schema = {
  userTable,
  otpTable,
};

export class Database {
  private static instance: any;

  private constructor() {}

  public static getInstance(): any {
    if (!Database.instance) {
      const connectionString = process.env.DATABASE_URL;
      console.log("DB Connection String:", connectionString);
      const pool = new Pool({
        connectionString,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
        ssl: { rejectUnauthorized: false },
      });
      Database.instance = drizzle(pool, { schema });
      console.log("\u2705 Drizzle connected to PostgreSQL");
    }
    return Database.instance;
  }
}
