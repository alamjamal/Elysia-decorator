CREATE TABLE "uploads" (
	"id" varchar PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"document_url" varchar(500) NOT NULL,
	"file_name" varchar(255) NOT NULL,
	"file_size" varchar(50),
	"mime_type" varchar(100),
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "otp_codes" (
	"id" varchar PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"otp" varchar(6) NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "myusers" (
	"id" varchar PRIMARY KEY NOT NULL,
	"name" varchar(50),
	"email" varchar NOT NULL,
	"password" varchar NOT NULL,
	"mobile" varchar(15) NOT NULL,
	"role" varchar DEFAULT 'user' NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "myusers_email_unique" UNIQUE("email"),
	CONSTRAINT "myusers_mobile_unique" UNIQUE("mobile")
);
--> statement-breakpoint
ALTER TABLE "uploads" ADD CONSTRAINT "uploads_user_id_myusers_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."myusers"("id") ON DELETE cascade ON UPDATE no action;