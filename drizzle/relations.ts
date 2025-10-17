import { relations } from "drizzle-orm/relations";
import { permissions, rolePermissions, roles, myusers, uploads, users, otps, hospitals, doctors } from "./schema";

export const rolePermissionsRelations = relations(rolePermissions, ({one}) => ({
	permission: one(permissions, {
		fields: [rolePermissions.permissionId],
		references: [permissions.id]
	}),
	role: one(roles, {
		fields: [rolePermissions.roleId],
		references: [roles.id]
	}),
}));

export const permissionsRelations = relations(permissions, ({many}) => ({
	rolePermissions: many(rolePermissions),
}));

export const rolesRelations = relations(roles, ({many}) => ({
	rolePermissions: many(rolePermissions),
}));

export const uploadsRelations = relations(uploads, ({one}) => ({
	myuser: one(myusers, {
		fields: [uploads.userId],
		references: [myusers.id]
	}),
}));

export const myusersRelations = relations(myusers, ({many}) => ({
	uploads: many(uploads),
}));

export const otpsRelations = relations(otps, ({one}) => ({
	user: one(users, {
		fields: [otps.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	otps: many(otps),
}));

export const doctorsRelations = relations(doctors, ({one}) => ({
	hospital: one(hospitals, {
		fields: [doctors.hospitalId],
		references: [hospitals.id]
	}),
}));

export const hospitalsRelations = relations(hospitals, ({many}) => ({
	doctors: many(doctors),
}));