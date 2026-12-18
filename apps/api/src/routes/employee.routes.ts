import { Router } from "express";
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
} from "../controllers/employee.controller";
import {
  protect,
  restrictTo,
  validate,
  validateQuery,
  validateParams,
} from "../middlewares";
import { UserRole } from "../enums";
import {
  getEmployeesQuerySchema,
  employeeIdParamSchema,
  createEmployeeSchema,
} from "../validations";

const router = Router();

/**
 * @route GET /api/employees
 * @desc Retrieve a paginated list of employees with optional filters
 * @access Private
 */
router.get("/", protect, validateQuery(getEmployeesQuerySchema), getEmployees);

/**
 * @route POST /api/employees
 * @desc Create a new employee (admin/hr only)
 * @access Private (COMPANY_ADMIN, HR_MANAGER)
 */
router.post(
  "/",
  protect,
  restrictTo(UserRole.COMPANY_ADMIN, UserRole.HR_MANAGER),
  validate(createEmployeeSchema),
  createEmployee
);

/**
 * @route GET /api/employees/:id
 * @desc Retrieve a single employee by ID
 * @access Private
 */
router.get("/:id", protect, validateParams(employeeIdParamSchema), getEmployeeById);

export default router;
