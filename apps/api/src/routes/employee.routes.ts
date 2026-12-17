import { Router } from "express";
import { getEmployees, getEmployeeById } from "../controllers/employee.controller";
import { protect, validateQuery, validateParams } from "../middlewares";
import { getEmployeesQuerySchema, employeeIdParamSchema } from "../validations";

const router = Router();

/**
 * @route GET /api/employees
 * @desc Retrieve a paginated list of employees with optional filters
 * @access Private
 */
router.get("/", protect, validateQuery(getEmployeesQuerySchema), getEmployees);

/**
 * @route GET /api/employees/:id
 * @desc Retrieve a single employee by ID
 * @access Private
 */
router.get("/:id", protect, validateParams(employeeIdParamSchema), getEmployeeById);

export default router;
