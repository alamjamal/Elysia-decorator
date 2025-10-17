# File Uploads Module

This module handles file upload metadata tracking, storing references to uploaded files with user associations.

## Features

- ✅ Store file upload metadata (URL, filename, size, MIME type)
- ✅ Associate uploads with users via foreign key
- ✅ JWT authentication required for all endpoints
- ✅ Role-based access control (Admin can view all uploads)
- ✅ Cascade delete (when user is deleted, their uploads are removed)
- ✅ Automatic timestamps (uploadedAt, updatedAt)
- ✅ Indexed queries for performance (user_id, uploaded_at)

## Database Schema

```sql
CREATE TABLE "uploads" (
  "id" varchar PRIMARY KEY,
  "user_id" varchar NOT NULL REFERENCES "myusers"("id") ON DELETE CASCADE,
  "document_url" varchar(500) NOT NULL,
  "file_name" varchar(255) NOT NULL,
  "file_size" varchar(50),
  "mime_type" varchar(100),
  "uploaded_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Indexes
CREATE INDEX "idx_uploads_user_id" ON "uploads" ("user_id");
CREATE INDEX "idx_uploads_uploaded_at" ON "uploads" ("uploaded_at");
```

## API Endpoints

### 1. Create Upload Record

**POST** `/uploads`

Create a new upload record after uploading a file to storage.

**Headers:**

- `Authorization: Bearer <jwt_token>`

**Body:**

```json
{
  "userId": "user_clxxx123",
  "documentUrl": "https://storage.example.com/files/document.pdf",
  "fileName": "document.pdf",
  "fileSize": "1.5MB",
  "mimeType": "application/pdf"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Upload record created successfully",
  "data": {
    "id": "upload_clyyy456",
    "userId": "user_clxxx123",
    "documentUrl": "https://storage.example.com/files/document.pdf",
    "fileName": "document.pdf",
    "fileSize": "1.5MB",
    "mimeType": "application/pdf",
    "uploadedAt": "2025-10-17T10:00:00.000Z",
    "updatedAt": "2025-10-17T10:00:00.000Z"
  }
}
```

### 2. Get User's Uploads

**GET** `/uploads/user/:userId`

Retrieve all uploads for a specific user.

**Headers:**

- `Authorization: Bearer <jwt_token>`

**Response:**

```json
{
  "success": true,
  "message": "Uploads retrieved successfully",
  "count": 3,
  "data": [
    {
      "id": "upload_clyyy456",
      "userId": "user_clxxx123",
      "documentUrl": "https://storage.example.com/files/document.pdf",
      "fileName": "document.pdf",
      "fileSize": "1.5MB",
      "mimeType": "application/pdf",
      "uploadedAt": "2025-10-17T10:00:00.000Z",
      "updatedAt": "2025-10-17T10:00:00.000Z"
    }
  ]
}
```

### 3. Get Single Upload

**GET** `/uploads/:id`

Retrieve a specific upload by ID.

**Headers:**

- `Authorization: Bearer <jwt_token>`

**Response:**

```json
{
  "success": true,
  "message": "Upload retrieved successfully",
  "data": {
    "id": "upload_clyyy456",
    "userId": "user_clxxx123",
    "documentUrl": "https://storage.example.com/files/document.pdf",
    "fileName": "document.pdf",
    "fileSize": "1.5MB",
    "mimeType": "application/pdf",
    "uploadedAt": "2025-10-17T10:00:00.000Z",
    "updatedAt": "2025-10-17T10:00:00.000Z"
  }
}
```

### 4. Update Upload

**PUT** `/uploads/:id`

Update upload metadata (e.g., if file is replaced or renamed).

**Headers:**

- `Authorization: Bearer <jwt_token>`

**Body:**

```json
{
  "fileName": "new-document-name.pdf",
  "documentUrl": "https://storage.example.com/files/new-document.pdf"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Upload updated successfully",
  "data": {
    "id": "upload_clyyy456",
    "userId": "user_clxxx123",
    "documentUrl": "https://storage.example.com/files/new-document.pdf",
    "fileName": "new-document-name.pdf",
    "fileSize": "1.5MB",
    "mimeType": "application/pdf",
    "uploadedAt": "2025-10-17T10:00:00.000Z",
    "updatedAt": "2025-10-17T10:05:00.000Z"
  }
}
```

### 5. Delete Upload

**DELETE** `/uploads/:id`

Delete an upload record.

**Headers:**

- `Authorization: Bearer <jwt_token>`

**Response:**

```json
{
  "success": true,
  "message": "Upload deleted successfully",
  "data": {
    "id": "upload_clyyy456",
    "userId": "user_clxxx123",
    "documentUrl": "https://storage.example.com/files/document.pdf",
    "fileName": "document.pdf"
  }
}
```

### 6. Get All Uploads (Admin Only)

**GET** `/uploads/all`

Retrieve all uploads across all users. Requires ADMIN role.

**Headers:**

- `Authorization: Bearer <jwt_token>`

**Response:**

```json
{
  "success": true,
  "message": "All uploads retrieved successfully",
  "count": 25,
  "data": [
    {
      "id": "upload_clyyy456",
      "userId": "user_clxxx123",
      "documentUrl": "https://storage.example.com/files/document.pdf",
      "fileName": "document.pdf",
      "fileSize": "1.5MB",
      "mimeType": "application/pdf",
      "uploadedAt": "2025-10-17T10:00:00.000Z",
      "updatedAt": "2025-10-17T10:00:00.000Z"
    }
  ]
}
```

## Usage Examples

### Example 1: Upload a File and Create Record

```typescript
// 1. First, upload file to your storage (S3, Cloudinary, etc.)
const fileUrl = await uploadToStorage(file);

// 2. Then create the upload record
const response = await fetch("http://localhost:3000/uploads", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${jwtToken}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    userId: currentUser.id,
    documentUrl: fileUrl,
    fileName: file.name,
    fileSize: formatFileSize(file.size),
    mimeType: file.type,
  }),
});
```

### Example 2: Get User's Upload History

```typescript
const response = await fetch(`http://localhost:3000/uploads/user/${userId}`, {
  headers: {
    Authorization: `Bearer ${jwtToken}`,
  },
});

const { data: uploads } = await response.json();
console.log(`User has ${uploads.length} uploads`);
```

### Example 3: Delete an Upload

```typescript
const response = await fetch(`http://localhost:3000/uploads/${uploadId}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${jwtToken}`,
  },
});
```

## File Structure

```
src/modules/uploads/
├── upload.table.ts       # Drizzle ORM table definition
├── upload.dto.ts         # Data Transfer Objects (validation schemas)
├── upload.service.ts     # Business logic layer
└── upload.controller.ts  # HTTP endpoints
```

## Migration

The uploads table migration is located at:

- **Migration SQL:** `drizzle/0001_add_uploads_table.sql`
- **Migration Script:** `scripts/migrate-uploads.js`

To run the migration:

```bash
node scripts/migrate-uploads.js
```

## Notes

1. **File Storage:** This module only stores metadata. Actual file storage should be handled separately (AWS S3, Cloudinary, Google Cloud Storage, etc.)

2. **Security:**
   - All endpoints require JWT authentication
   - Users can only access their own uploads (except admins)
   - Cascade delete ensures cleanup when users are removed

3. **Performance:**
   - Indexed on `user_id` for fast user-specific queries
   - Indexed on `uploaded_at` for chronological sorting
   - Results ordered by most recent first

4. **File Size:** Stored as string (e.g., "1.5MB") for display purposes. Convert to bytes if you need numerical operations.

5. **MIME Types:** Common examples:
   - PDF: `application/pdf`
   - JPEG: `image/jpeg`
   - PNG: `image/png`
   - Word Doc: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

## Integration with Existing Modules

The uploads module integrates seamlessly with the existing user authentication system:

- Uses the same JWT guard as other protected routes
- References the `myusers` table via foreign key
- Follows the same NestJS-style decorator pattern
- Includes full logging and error handling

## Future Enhancements

Possible improvements:

- [ ] Add file type validation
- [ ] Implement file size limits
- [ ] Add virus scanning integration
- [ ] Support for sharing uploads between users
- [ ] Add upload categories/tags
- [ ] Implement soft delete (archive) option
- [ ] Add expiration dates for temporary uploads
- [ ] Generate thumbnails for images
- [ ] Track download count
