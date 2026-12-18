import { IUser } from "./user.interface";

/**
 * Standard pagination metadata structure.
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Filter parameters for querying employee lists.
 */
export interface EmployeeFilterQuery {
  departmentId?: string;
  role?: string;
  employmentStatus?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

/**
 * Standard response structure for paginated employee listing.
 */
export interface PaginatedEmployeesResponse {
  success: boolean;
  data: {
    employees: IUser[];
    pagination: PaginationMeta;
  };
}

/**
 * Standard response structure for retrieving a single employee.
 */
export interface SingleEmployeeResponse {
  success: boolean;
  data: {
    employee: IUser;
  };
}

/**
 * Payload interface for creating a new employee.
 */
export interface CreateEmployeePayload {
  name: string;
  email: string;
  password: string;
  designation: string;
  role?: string;
  employmentType?: string;
  employmentStatus?: string;
  gender?: string;
  departmentId?: string;
  managerId?: string;
  phone?: string;
  avatar?: string;
  dob?: Date;
  joinDate?: Date;
}

/**
 * Standard response structure for creating an employee.
 */
export interface CreateEmployeeResponse {
  success: boolean;
  data: {
    employee: IUser;
  };
}
