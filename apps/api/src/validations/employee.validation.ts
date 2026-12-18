import { z } from "zod";
import {
  UserRole,
  EmploymentType,
  EmploymentStatus,
  Gender,
} from "../enums";

/**
 * Validation schema for employee list query parameters.
 */
export const getEmployeesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  departmentId: z.string().trim().optional(),
  role: z.nativeEnum(UserRole).optional(),
  employmentStatus: z.nativeEnum(EmploymentStatus).optional(),
  search: z.string().trim().optional(),
  sortBy: z.enum(["name", "email", "role", "joinDate", "createdAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type GetEmployeesQueryInput = z.infer<typeof getEmployeesQuerySchema>;

/**
 * Validation schema for employee ID route parameter.
 */
export const employeeIdParamSchema = z.object({
  id: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, "Invalid employee ID"),
});

export type EmployeeIdParamInput = z.infer<typeof employeeIdParamSchema>;

/**
 * Validation schema for creating a new employee.
 */
export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  designation: z.string().trim().min(1, "Designation is required"),
  role: z.nativeEnum(UserRole).optional().default(UserRole.EMPLOYEE),
  employmentType: z
    .nativeEnum(EmploymentType)
    .optional()
    .default(EmploymentType.FULL_TIME),
  employmentStatus: z
    .nativeEnum(EmploymentStatus)
    .optional()
    .default(EmploymentStatus.ACTIVE),
  gender: z.nativeEnum(Gender).optional(),
  departmentId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid department ID")
    .optional(),
  managerId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid manager ID")
    .optional(),
  phone: z.string().trim().optional(),
  avatar: z.string().url("Avatar must be a valid URL").optional(),
  dob: z.coerce.date().optional(),
  joinDate: z.coerce.date().optional().default(() => new Date()),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
