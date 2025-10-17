import { injectable } from "tsyringe";
import { Database } from "../../config/database";
import { uploadTable } from "./upload.table";
import { eq, and, desc } from "drizzle-orm";

@injectable()
export class UploadService {
  private db = Database.getInstance().db;

  /**
   * Create a new upload record
   */
  async createUpload(data: {
    userId: string;
    documentUrl: string;
    fileName: string;
    fileSize?: string;
    mimeType?: string;
  }) {
    const [upload] = await this.db
      .insert(uploadTable)
      .values({
        userId: data.userId,
        documentUrl: data.documentUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
      })
      .returning();

    return upload;
  }

  /**
   * Get all uploads for a specific user
   */
  async getUploadsByUserId(userId: string) {
    const uploads = await this.db
      .select()
      .from(uploadTable)
      .where(eq(uploadTable.userId, userId))
      .orderBy(desc(uploadTable.uploadedAt));

    return uploads;
  }

  /**
   * Get a specific upload by ID
   */
  async getUploadById(id: string) {
    const [upload] = await this.db
      .select()
      .from(uploadTable)
      .where(eq(uploadTable.id, id))
      .limit(1);

    if (!upload) {
      throw new Error("Upload not found");
    }

    return upload;
  }

  /**
   * Get a specific upload by ID and user ID (for authorization)
   */
  async getUploadByIdAndUserId(id: string, userId: string) {
    const [upload] = await this.db
      .select()
      .from(uploadTable)
      .where(and(eq(uploadTable.id, id), eq(uploadTable.userId, userId)))
      .limit(1);

    if (!upload) {
      throw new Error("Upload not found or access denied");
    }

    return upload;
  }

  /**
   * Update an upload record
   */
  async updateUpload(
    id: string,
    data: {
      documentUrl?: string;
      fileName?: string;
      fileSize?: string;
      mimeType?: string;
    }
  ) {
    const [upload] = await this.db
      .update(uploadTable)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(uploadTable.id, id))
      .returning();

    if (!upload) {
      throw new Error("Upload not found");
    }

    return upload;
  }

  /**
   * Delete an upload record
   */
  async deleteUpload(id: string) {
    const [upload] = await this.db
      .delete(uploadTable)
      .where(eq(uploadTable.id, id))
      .returning();

    if (!upload) {
      throw new Error("Upload not found");
    }

    return upload;
  }

  /**
   * Get all uploads (admin only)
   */
  async getAllUploads() {
    const uploads = await this.db
      .select()
      .from(uploadTable)
      .orderBy(desc(uploadTable.uploadedAt));

    return uploads;
  }
}
