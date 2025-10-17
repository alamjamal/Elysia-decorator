import { injectable } from "tsyringe";
import { FileUploadService } from "./file-upload.service";
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Use,
} from "../../common/decorators/elysia-decorators";
import { jwtGuard } from "../auth/jwt.guard";
import { rolesGuard } from "../auth/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "../../common/enums/UserRole";
import { t } from "elysia";

// File upload DTOs
const FileUploadDto = t.Object({
  files: t.Files(), // Multiple files
});

const SingleFileUploadDto = t.Object({
  file: t.File(), // Single file
});

@injectable()
@Controller("/files")
export class FileUploadController {
  constructor(private fileUploadService: FileUploadService) {}

  /**
   * Upload a single file
   * POST /files/upload
   */
  @Post("/upload")
  @Use(jwtGuard)
  async uploadSingleFile(ctx: any) {
    try {
      console.log("📤 Upload context keys:", Object.keys(ctx || {}));
      console.log("📤 Upload ctx.body:", ctx?.body);
      console.log("📤 Upload ctx.file:", ctx?.file);
      console.log("📤 Upload ctx.files:", ctx?.files);
      console.log("📤 Upload ctx.request:", !!ctx?.request);

      // In Elysia, uploaded files might be directly in ctx
      let file = ctx?.body?.file || ctx?.file || ctx?.files;

      // Also check if it's in the body as form data
      if (!file && ctx?.body) {
        const body = ctx.body;
        console.log("📤 Body type:", typeof body);
        console.log("📤 Body constructor:", body?.constructor?.name);

        if (body instanceof FormData) {
          file = body.get("file");
        } else if (body && typeof body === "object") {
          file = body.file;
        }
      }

      const user = ctx?.user;

      console.log("📤 Found file:", !!file);
      console.log("📤 Found user:", !!user);

      if (!file) {
        return {
          success: false,
          message: "No file provided",
        };
      }

      if (!user?.userId) {
        return {
          success: false,
          message: "User not authenticated",
        };
      }

      const result = await this.fileUploadService.uploadFile(file, user.userId);

      return {
        success: true,
        message: "File uploaded successfully",
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to upload file",
        error: process.env.NODE_ENV === "development" ? error.stack : undefined,
      };
    }
  }

  /**
   * Upload multiple files
   * POST /files/upload-multiple
   */
  @Post("/upload-multiple")
  @Use(jwtGuard)
  async uploadMultipleFiles(context: any) {
    try {
      const { body, user, request } = context;

      // Handle form data for multiple file uploads in Elysia
      let files;

      if (body && body.files) {
        files = body.files;
      } else if (request && request.body) {
        // Try to get files from request body directly
        const formData = request.body;
        if (formData instanceof FormData) {
          files = formData.getAll("files");
        }
      }

      if (!files || !Array.isArray(files) || files.length === 0) {
        return {
          success: false,
          message: "No files provided or files is not an array",
        };
      }

      const results = await this.fileUploadService.uploadMultipleFiles(
        files,
        user.userId
      );

      return {
        success: true,
        message: `Successfully uploaded ${results.length} files`,
        data: results,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to upload files",
        error: process.env.NODE_ENV === "development" ? error.stack : undefined,
      };
    }
  }

  /**
   * Get user's uploaded files
   * GET /files/my-uploads
   */
  @Get("/my-uploads")
  @Use(jwtGuard)
  async getMyUploads(context: any) {
    try {
      const { user, query } = context;
      const limit = parseInt(query.limit || "50");
      const offset = parseInt(query.offset || "0");

      const uploads = await this.fileUploadService.getUserUploads(
        user.userId,
        limit,
        offset
      );

      return {
        success: true,
        message: "Uploads retrieved successfully",
        data: uploads,
        count: uploads.length,
        pagination: {
          limit,
          offset,
          hasMore: uploads.length === limit,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve uploads",
      };
    }
  }

  /**
   * Get file information by ID
   * GET /files/:id
   */
  @Get("/:id")
  @Use(jwtGuard)
  async getFileInfo(context: any) {
    try {
      const { params, user } = context;
      const upload = await this.fileUploadService.getFileInfo(
        params.id,
        user.userId
      );

      return {
        success: true,
        message: "File info retrieved successfully",
        data: upload,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve file info",
      };
    }
  }

  /**
   * Delete a file
   * DELETE /files/:id
   */
  @Delete("/:id")
  @Use(jwtGuard)
  async deleteFile(context: any) {
    try {
      const { params, user } = context;
      await this.fileUploadService.deleteFile(params.id, user.userId);

      return {
        success: true,
        message: "File deleted successfully",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to delete file",
      };
    }
  }

  /**
   * Get upload statistics for current user
   * GET /files/stats/my-stats
   */
  @Get("/stats/my-stats")
  @Use(jwtGuard)
  async getMyUploadStats(context: any) {
    try {
      const { user } = context;
      const stats = await this.fileUploadService.getUploadStats(user.userId);

      return {
        success: true,
        message: "Upload statistics retrieved successfully",
        data: stats,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve statistics",
      };
    }
  }

  /**
   * Get all uploads (Admin only)
   * GET /files/admin/all-uploads
   */
  @Get("/admin/all-uploads")
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async getAllUploads(context: any) {
    try {
      const { query } = context;
      const limit = parseInt(query.limit || "100");
      const offset = parseInt(query.offset || "0");

      const uploads = await this.fileUploadService.getAllUploads(limit, offset);

      return {
        success: true,
        message: "All uploads retrieved successfully",
        data: uploads,
        count: uploads.length,
        pagination: {
          limit,
          offset,
          hasMore: uploads.length === limit,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve uploads",
      };
    }
  }

  /**
   * Get system-wide upload statistics (Admin only)
   * GET /files/admin/stats
   */
  @Get("/admin/stats")
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async getSystemStats() {
    try {
      const stats = await this.fileUploadService.getUploadStats();

      return {
        success: true,
        message: "System statistics retrieved successfully",
        data: stats,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve statistics",
      };
    }
  }

  /**
   * Delete any file (Admin only)
   * DELETE /files/admin/:id
   */
  @Delete("/admin/:id")
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async adminDeleteFile(context: any) {
    try {
      const { params } = context;
      await this.fileUploadService.deleteFile(params.id); // No userId restriction for admin

      return {
        success: true,
        message: "File deleted successfully",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to delete file",
      };
    }
  }

  /**
   * Get upload configuration (Admin only)
   * GET /files/admin/config
   */
  @Get("/admin/config")
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async getUploadConfig() {
    try {
      const config = this.fileUploadService.getConfig();

      return {
        success: true,
        message: "Upload configuration retrieved successfully",
        data: config,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve configuration",
      };
    }
  }
}
