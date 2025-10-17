import { injectable } from "tsyringe";
import { Database } from "../../config/database";
import { uploadTable } from "./upload.table";
import { eq, and, desc } from "drizzle-orm";
import { writeFile, mkdir, unlink } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { createId } from "@paralleldrive/cuid2";

export interface UploadConfig {
  maxFileSize: number; // in bytes
  allowedMimeTypes: string[];
  uploadDir: string;
  baseUrl: string;
}

@injectable()
export class FileUploadService {
  private db = Database.getInstance();

  private config: UploadConfig = {
    maxFileSize: 10 * 1024 * 1024, // 10MB default
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/csv",
      "application/json",
    ],
    uploadDir: process.env.UPLOAD_DIR || "./uploads",
    baseUrl: process.env.BASE_URL || "http://localhost:3000",
  };

  constructor() {
    // Ensure upload directory exists
    this.ensureUploadDir();
  }

  /**
   * Ensure upload directory exists
   */
  private async ensureUploadDir() {
    if (!existsSync(this.config.uploadDir)) {
      await mkdir(this.config.uploadDir, { recursive: true });
    }
  }

  /**
   * Validate uploaded file (size, type, etc.)
   */
  private validateFile(file: File): void {
    // Check file size
    if (file.size > this.config.maxFileSize) {
      throw new Error(
        `File size exceeds maximum allowed size of ${this.formatFileSize(this.config.maxFileSize)}`
      );
    }

    // Check MIME type (handle charset specifications)
    const fileType = file.type.split(";")[0]; // Remove charset info like ";charset=utf-8"
    if (!this.config.allowedMimeTypes.includes(fileType)) {
      throw new Error(
        `File type ${file.type} is not allowed. Allowed types: ${this.config.allowedMimeTypes.join(", ")}`
      );
    }
  }

  /**
   * Generate unique filename
   */
  private generateFileName(originalName: string): string {
    const ext = originalName.split(".").pop();
    const uniqueId = createId();
    return `${uniqueId}.${ext}`;
  }

  /**
   * Format file size for display
   */
  private formatFileSize(bytes: number): string {
    const units = ["B", "KB", "MB", "GB"];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${Math.round(size * 100) / 100}${units[unitIndex]}`;
  }

  /**
   * Upload file to local storage
   */
  async uploadFile(
    file: File,
    userId: string
  ): Promise<{
    id: string;
    fileName: string;
    originalName: string;
    fileSize: string;
    mimeType: string;
    documentUrl: string;
    uploadedAt: Date;
  }> {
    // Validate file
    this.validateFile(file);

    // Generate unique filename
    const fileName = this.generateFileName(file.name);
    const filePath = join(this.config.uploadDir, fileName);

    try {
      // Convert File to ArrayBuffer and then to Buffer for Node.js
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Save file to disk
      await writeFile(filePath, buffer);

      // Create document URL
      const documentUrl = `${this.config.baseUrl}/files/serve/${fileName}`;

      // Save metadata to database
      const [upload] = await this.db
        .insert(uploadTable)
        .values({
          userId,
          documentUrl,
          fileName: file.name, // Original filename
          fileSize: this.formatFileSize(file.size),
          mimeType: file.type,
        })
        .returning();

      return {
        id: upload.id,
        fileName: fileName, // Generated filename
        originalName: file.name, // Original filename
        fileSize: this.formatFileSize(file.size),
        mimeType: file.type,
        documentUrl,
        uploadedAt: upload.uploadedAt,
      };
    } catch (error) {
      // Clean up file if database operation fails
      try {
        await unlink(filePath);
      } catch (unlinkError) {
        console.error(
          "Failed to clean up file after database error:",
          unlinkError
        );
      }

      throw new Error(
        `Failed to upload file: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(
    files: File[],
    userId: string
  ): Promise<
    Array<{
      id: string;
      fileName: string;
      originalName: string;
      fileSize: string;
      mimeType: string;
      documentUrl: string;
      uploadedAt: Date;
    }>
  > {
    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        const result = await this.uploadFile(file, userId);
        results.push(result);
      } catch (error) {
        errors.push({
          fileName: file.name,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    if (errors.length > 0 && results.length === 0) {
      throw new Error(
        `All uploads failed: ${errors.map((e) => `${e.fileName}: ${e.error}`).join(", ")}`
      );
    }

    return results;
  }

  /**
   * Delete file and record
   */
  async deleteFile(id: string, userId?: string): Promise<void> {
    // Get upload record
    const whereCondition = userId
      ? and(eq(uploadTable.id, id), eq(uploadTable.userId, userId))
      : eq(uploadTable.id, id);

    const [upload] = await this.db
      .select()
      .from(uploadTable)
      .where(whereCondition)
      .limit(1);

    if (!upload) {
      throw new Error("Upload not found or access denied");
    }

    // Extract filename from URL
    const fileName = upload.documentUrl.split("/").pop();

    if (fileName) {
      const filePath = join(this.config.uploadDir, fileName);

      try {
        // Delete physical file
        await unlink(filePath);
      } catch (error) {
        console.error("Failed to delete physical file:", error);
        // Continue with database deletion even if file deletion fails
      }
    }

    // Delete database record
    await this.db.delete(uploadTable).where(eq(uploadTable.id, id));
  }

  /**
   * Get file info by ID
   */
  async getFileInfo(id: string, userId?: string) {
    const whereCondition = userId
      ? and(eq(uploadTable.id, id), eq(uploadTable.userId, userId))
      : eq(uploadTable.id, id);

    const [upload] = await this.db
      .select()
      .from(uploadTable)
      .where(whereCondition)
      .limit(1);

    if (!upload) {
      throw new Error("Upload not found or access denied");
    }

    return upload;
  }

  /**
   * Get all uploads for a user
   */
  async getUserUploads(userId: string, limit = 50, offset = 0) {
    const uploads = await this.db
      .select()
      .from(uploadTable)
      .where(eq(uploadTable.userId, userId))
      .orderBy(desc(uploadTable.uploadedAt))
      .limit(limit)
      .offset(offset);

    return uploads;
  }

  /**
   * Get all uploads (admin only)
   */
  async getAllUploads(limit = 100, offset = 0) {
    const uploads = await this.db
      .select()
      .from(uploadTable)
      .orderBy(desc(uploadTable.uploadedAt))
      .limit(limit)
      .offset(offset);

    return uploads;
  }

  /**
   * Get upload statistics
   */
  async getUploadStats(userId?: string) {
    // This would be more complex with proper SQL aggregation
    // For now, we'll do a simple count
    const uploads = userId
      ? await this.db
          .select()
          .from(uploadTable)
          .where(eq(uploadTable.userId, userId))
      : await this.db.select().from(uploadTable);

    const totalUploads = uploads.length;
    const totalSize = uploads.reduce((sum, upload) => {
      // Simple parsing of size string (e.g., "1.5MB")
      const sizeStr = upload.fileSize || "0B";
      const match = sizeStr.match(/^([\d.]+)([A-Z]+)$/);
      if (!match) return sum;

      const [, value, unit] = match;
      const multipliers = {
        B: 1,
        KB: 1024,
        MB: 1024 * 1024,
        GB: 1024 * 1024 * 1024,
      };
      return (
        sum +
        parseFloat(value) * (multipliers[unit as keyof typeof multipliers] || 1)
      );
    }, 0);

    return {
      totalUploads,
      totalSize: this.formatFileSize(totalSize),
      totalSizeBytes: totalSize,
    };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<UploadConfig>) {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  getConfig(): UploadConfig {
    return { ...this.config };
  }
}
