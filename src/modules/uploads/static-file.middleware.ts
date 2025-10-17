import { Elysia } from "elysia";
import { join } from "path";
import { existsSync } from "fs";

/**
 * Static file server for serving uploaded files
 * This middleware serves files from the uploads directory
 */
export const staticFileMiddleware = (uploadDir: string = "./uploads") => {
  return new Elysia({ name: "static-files" }).get(
    "/files/serve/:filename",
    async ({ params, set }) => {
      try {
        const { filename } = params;

        // Basic security check - prevent directory traversal
        if (
          filename.includes("..") ||
          filename.includes("/") ||
          filename.includes("\\")
        ) {
          set.status = 400;
          return { error: "Invalid filename" };
        }

        const filePath = join(uploadDir, filename);

        if (!existsSync(filePath)) {
          set.status = 404;
          return { error: "File not found" };
        }

        // Read and serve the file
        const file = Bun.file(filePath);

        if (!(await file.exists())) {
          set.status = 404;
          return { error: "File not found" };
        }

        // Set appropriate headers
        set.headers["Content-Type"] = file.type || "application/octet-stream";
        set.headers["Content-Length"] = file.size.toString();

        // Optional: Add cache headers for better performance
        set.headers["Cache-Control"] = "public, max-age=3600"; // 1 hour cache

        return file;
      } catch (error) {
        console.error("Error serving file:", error);
        set.status = 500;
        return { error: "Internal server error" };
      }
    }
  );
};
