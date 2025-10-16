import { pgTable, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";

export const otpTable = pgTable("otp_codes", {
  id: varchar("id")
    .$defaultFn(() => createId())
    .primaryKey(),
  userId: varchar("user_id").notNull(),
  otp: varchar("otp", { length: 6 }).notNull(),
  isVerified: boolean("is_verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const otpTables = { otpTable };
