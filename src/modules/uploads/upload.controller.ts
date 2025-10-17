import { injectable } from "tsyringe";
import { UploadService } from "./upload.service";
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Use,
} from "../../common/decorators/elysia-decorators";
import { jwtGuard } from "../auth/jwt.guard";
import { rolesGuard } from "../auth/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "../../common/enums/UserRole";
import { CreateUploadDto, UpdateUploadDto } from "./upload.dto";

@injectable()
@Controller("/uploads")
export class UploadController {
  constructor(private uploadService: UploadService) {}

  /**
   * Create a new upload record
   * POST /uploads
   */
  @Post("/", { body: CreateUploadDto })
  @Use(jwtGuard)
  async createUpload(@Body() body: any) {
    try {
      const upload = await this.uploadService.createUpload(body);
      return {
        success: true,
        message: "Upload record created successfully",
        data: upload,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to create upload record",
      };
    }
  }

  /**
   * Get all uploads for a specific user
   * GET /uploads/user/:userId
   */
  @Get("/user/:userId")
  @Use(jwtGuard)
  async getUploadsByUserId(context: any) {
    try {
      const { params } = context;
      const uploads = await this.uploadService.getUploadsByUserId(
        params.userId
      );
      return {
        success: true,
        message: "Uploads retrieved successfully",
        data: uploads,
        count: uploads.length,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve uploads",
      };
    }
  }

  /**
   * Get a specific upload by ID
   * GET /uploads/:id
   */
  @Get("/:id")
  @Use(jwtGuard)
  async getUploadById(context: any) {
    try {
      const { params } = context;
      const upload = await this.uploadService.getUploadById(params.id);
      return {
        success: true,
        message: "Upload retrieved successfully",
        data: upload,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve upload",
      };
    }
  }

  /**
   * Update an upload record
   * PUT /uploads/:id
   */
  @Put("/:id", { body: UpdateUploadDto })
  @Use(jwtGuard)
  async updateUpload(context: any) {
    try {
      const { params, body } = context;
      const upload = await this.uploadService.updateUpload(params.id, body);
      return {
        success: true,
        message: "Upload updated successfully",
        data: upload,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to update upload",
      };
    }
  }

  /**
   * Delete an upload record
   * DELETE /uploads/:id
   */
  @Delete("/:id")
  @Use(jwtGuard)
  async deleteUpload(context: any) {
    try {
      const { params } = context;
      const upload = await this.uploadService.deleteUpload(params.id);
      return {
        success: true,
        message: "Upload deleted successfully",
        data: upload,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to delete upload",
      };
    }
  }

  /**
   * Get all uploads (Admin only)
   * GET /uploads/all
   */
  @Get("/all")
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async getAllUploads() {
    try {
      const uploads = await this.uploadService.getAllUploads();
      return {
        success: true,
        message: "All uploads retrieved successfully",
        data: uploads,
        count: uploads.length,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to retrieve uploads",
      };
    }
  }
}
