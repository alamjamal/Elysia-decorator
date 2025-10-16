import { pgTable, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { UserRole } from "../../common/enums/UserRole";

export const userTable = pgTable("myusers", {
  id: varchar("id")
    .$defaultFn(() => createId())
    .primaryKey(),
  name: varchar("name", { length: 50 }),
  email: varchar("email").notNull().unique(),
  password: varchar("password").notNull(),
  mobile: varchar("mobile", { length: 15 }).notNull().unique(),
  role: varchar("role", {
    enum: [UserRole.ADMIN, UserRole.USER, UserRole.DOCTOR],
  })
    .notNull()
    .default(UserRole.USER),
  isVerified: boolean("is_verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const table = { userTable };
