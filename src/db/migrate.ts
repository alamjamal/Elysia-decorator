import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

const runMigrate = async () => {
  if (!process.env.DATABASE_URL && !process.env.DB_URL) {
    throw new Error(
      "DATABASE_URL or DB_URL is not defined in environment variables"
    );
  }

  const databaseUrl = process.env.DATABASE_URL || process.env.DB_URL;

  console.log("🔗 Connecting to database...");

  // Create connection pool with SSL support (same as Database class)
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 1, // Use single connection for migrations
    ssl: { rejectUnauthorized: false }, // Required for managed databases
  });

  const db = drizzle(pool);

  console.log("⏳ Running migrations...");

  const start = Date.now();

  try {
    await migrate(db, { migrationsFolder: "drizzle" });

    const end = Date.now();

    console.log(`✅ Migrations completed successfully in ${end - start}ms`);
    console.log("📊 All database changes have been applied");

    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed");
    console.error(error);
    process.exit(1);
  }
};

runMigrate().catch((err) => {
  console.error("❌ Migration script failed");
  console.error(err);
  process.exit(1);
});
