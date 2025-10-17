import { t } from "elysia";

export const CreateUploadDto = t.Object({
  userId: t.String({ minLength: 1, description: "User ID" }),
  documentUrl: t.String({
    minLength: 1,
    maxLength: 500,
    description: "URL of the uploaded document",
  }),
  fileName: t.String({
    minLength: 1,
    maxLength: 255,
    description: "Name of the file",
  }),
  fileSize: t.Optional(
    t.String({ maxLength: 50, description: "File size (e.g., '1.5MB')" })
  ),
  mimeType: t.Optional(
    t.String({ maxLength: 100, description: "MIME type (e.g., 'image/jpeg')" })
  ),
});

export const UpdateUploadDto = t.Object({
  documentUrl: t.Optional(
    t.String({
      minLength: 1,
      maxLength: 500,
      description: "URL of the uploaded document",
    })
  ),
  fileName: t.Optional(
    t.String({
      minLength: 1,
      maxLength: 255,
      description: "Name of the file",
    })
  ),
  fileSize: t.Optional(
    t.String({ maxLength: 50, description: "File size (e.g., '1.5MB')" })
  ),
  mimeType: t.Optional(
    t.String({ maxLength: 100, description: "MIME type (e.g., 'image/jpeg')" })
  ),
});

export const UploadIdDto = t.Object({
  id: t.String({ minLength: 1, description: "Upload ID" }),
});

export const UserIdDto = t.Object({
  userId: t.String({ minLength: 1, description: "User ID" }),
});
