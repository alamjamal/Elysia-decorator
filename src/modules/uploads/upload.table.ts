import { pgTable, varchar, timestamp } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { userTable } from "../users/user.table";

export const uploadTable = pgTable("uploads", {
  id: varchar("id")
    .$defaultFn(() => createId())
    .primaryKey(),
  userId: varchar("user_id")
    .notNull()
    .references(() => userTable.id, { onDelete: "cascade" }),
  documentUrl: varchar("document_url", { length: 500 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileSize: varchar("file_size", { length: 50 }), // Store as string (e.g., "1.5MB")
  mimeType: varchar("mime_type", { length: 100 }), // e.g., "application/pdf", "image/jpeg"
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const uploadTables = { uploadTable };
