import { pgTable, index, unique, uuid, varchar, text, timestamp, boolean, foreignKey, integer, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const doctorQualification = pgEnum("doctor_qualification", ['MBBS', 'MD', 'MS', 'BDS', 'MDS', 'BAMS', 'BHMS', 'BUMS', 'BNYS', 'BSMS', 'BASM', 'DNB', 'DM', 'MCH', 'Diploma', 'Fellowship', 'PhD'])
export const userRole = pgEnum("user_role", ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'STAFF', 'USER'])


export const accessMatrix = pgTable("access_matrix", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	role: varchar({ length: 255 }).notNull(),
	resource: varchar({ length: 255 }),
	action: varchar({ length: 255 }),
	description: text(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	permissionKey: varchar({ length: 255 }).notNull(),
	hasAccess: boolean().default(false),
}, (table) => [
	index("idx_access_matrix_has_access").using("btree", table.hasAccess.asc().nullsLast().op("bool_ops")),
	index("idx_access_matrix_permission_key").using("btree", table.permissionKey.asc().nullsLast().op("text_ops")),
	index("idx_access_matrix_resource").using("btree", table.resource.asc().nullsLast().op("text_ops")),
	index("idx_access_matrix_role").using("btree", table.role.asc().nullsLast().op("text_ops")),
	unique("unique_access_matrix_role_permission").on(table.role, table.permissionKey),
]);

export const roles = pgTable("roles", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: varchar({ length: 255 }).notNull(),
	description: text(),
	isActive: boolean().default(true),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_roles_name").using("btree", table.name.asc().nullsLast().op("text_ops")),
	unique("roles_name_unique").on(table.name),
]);

export const rolePermissions = pgTable("role_permissions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	roleId: uuid().notNull(),
	permissionId: uuid().notNull(),
	hasAccess: boolean().default(true),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_role_permissions_permission_id").using("btree", table.permissionId.asc().nullsLast().op("uuid_ops")),
	index("idx_role_permissions_role_id").using("btree", table.roleId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.permissionId],
			foreignColumns: [permissions.id],
			name: "role_permissions_permissionId_permissions_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.roleId],
			foreignColumns: [roles.id],
			name: "role_permissions_roleId_roles_id_fk"
		}).onDelete("cascade"),
	unique("unique_role_permission_new").on(table.roleId, table.permissionId),
]);

export const permissions = pgTable("permissions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	resource: varchar({ length: 255 }).notNull(),
	action: varchar({ length: 255 }).notNull(),
	key: varchar({ length: 255 }).notNull(),
	description: text(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_permissions_key").using("btree", table.key.asc().nullsLast().op("text_ops")),
	unique("unique_permission_resource_action").on(table.resource, table.action),
	unique("permissions_key_unique").on(table.key),
]);

export const otpCodes = pgTable("otp_codes", {
	id: varchar().primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	otp: varchar({ length: 6 }).notNull(),
	isVerified: boolean("is_verified").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
});

export const myusers = pgTable("myusers", {
	id: varchar().primaryKey().notNull(),
	name: varchar({ length: 50 }),
	email: varchar().notNull(),
	password: varchar().notNull(),
	mobile: varchar({ length: 15 }).notNull(),
	role: varchar().default('user').notNull(),
	isVerified: boolean("is_verified").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("myusers_email_unique").on(table.email),
	unique("myusers_mobile_unique").on(table.mobile),
]);

export const uploads = pgTable("uploads", {
	id: varchar().primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	documentUrl: varchar("document_url", { length: 500 }).notNull(),
	fileName: varchar("file_name", { length: 255 }).notNull(),
	fileSize: varchar("file_size", { length: 50 }),
	mimeType: varchar("mime_type", { length: 100 }),
	uploadedAt: timestamp("uploaded_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [myusers.id],
			name: "uploads_user_id_myusers_id_fk"
		}).onDelete("cascade"),
]);

export const otps = pgTable("otps", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid(),
	mobile: varchar({ length: 20 }),
	otp: varchar({ length: 6 }).notNull(),
	isRemember: boolean().default(false),
	isUsed: boolean().default(false),
	expiresAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_otps_expires_at").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	index("idx_otps_user_id").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "otps_userId_users_id_fk"
		}).onDelete("cascade"),
]);

export const hospitals = pgTable("hospitals", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	hospitalName: varchar({ length: 255 }).notNull(),
	email: varchar({ length: 255 }),
	mobileNumber: varchar({ length: 20 }),
	localAddress: text(),
	city: varchar({ length: 255 }),
	state: varchar({ length: 255 }),
	country: varchar({ length: 255 }),
	pincode: varchar({ length: 10 }),
	googleMapLink: text(),
	isActive: boolean().default(true),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_hospitals_city").using("btree", table.city.asc().nullsLast().op("text_ops")),
	index("idx_hospitals_email").using("btree", table.email.asc().nullsLast().op("text_ops")),
	index("idx_hospitals_name").using("btree", table.hospitalName.asc().nullsLast().op("text_ops")),
	index("idx_hospitals_state").using("btree", table.state.asc().nullsLast().op("text_ops")),
]);

export const doctors = pgTable("doctors", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	hospitalId: uuid().notNull(),
	name: varchar({ length: 255 }).notNull(),
	email: varchar({ length: 255 }),
	mobile: varchar({ length: 20 }),
	pinCode: varchar({ length: 10 }),
	localAddress: text(),
	state: varchar({ length: 255 }),
	district: varchar({ length: 255 }),
	role: varchar({ length: 50 }).default('doctor'),
	isVerified: boolean().default(false),
	isActivate: boolean().default(true),
	isBlocked: boolean().default(false),
	isFirstLogin: boolean().default(true),
	qualifications: varchar().array(),
	uploadedDocuments: varchar().array(),
	specialization: varchar({ length: 255 }),
	experience: integer(),
	bio: text(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_doctors_email").using("btree", table.email.asc().nullsLast().op("text_ops")),
	index("idx_doctors_hospital_id").using("btree", table.hospitalId.asc().nullsLast().op("uuid_ops")),
	index("idx_doctors_mobile").using("btree", table.mobile.asc().nullsLast().op("text_ops")),
	index("idx_doctors_specialization").using("btree", table.specialization.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.hospitalId],
			foreignColumns: [hospitals.id],
			name: "doctors_hospitalId_hospitals_id_fk"
		}).onDelete("restrict"),
]);

export const users = pgTable("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	username: varchar({ length: 255 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	mobile: varchar({ length: 20 }),
	password: varchar({ length: 255 }),
	firstName: varchar({ length: 255 }),
	lastName: varchar({ length: 255 }),
	role: userRole().default('USER'),
	isActive: boolean().default(true),
	emailVerified: boolean().default(false),
	firstTimeLogin: boolean().default(true),
	doctorId: uuid(),
	hospitalId: uuid(),
	blockedDoctor: uuid(),
	createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_users_email").using("btree", table.email.asc().nullsLast().op("text_ops")),
	index("idx_users_mobile").using("btree", table.mobile.asc().nullsLast().op("text_ops")),
	index("idx_users_role").using("btree", table.role.asc().nullsLast().op("enum_ops")),
	unique("users_email_unique").on(table.email),
]);
