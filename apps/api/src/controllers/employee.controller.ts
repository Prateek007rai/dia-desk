import { Request, Response, NextFunction } from "express";
import { User } from "../models";
import { CustomError } from "../middlewares/errorHandler";

/**
 * Retrieves a paginated list of employees with optional department,
 * role, employment status, and text search filters.
 *
 * @route GET /api/employees
 * @param {Request} req - Express request object containing query filters and authenticated user.
 * @param {Response} res - Express response object.
 * @param {NextFunction} next - Express next middleware function.
 */
export const getEmployees = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      page = 1,
      limit = 10,
      departmentId,
      role,
      employmentStatus,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query as any;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Tenant isolation: filter by the company of the authenticated user
    const query: Record<string, any> = {
      companyId: req.user.companyId,
    };

    if (departmentId) {
      query.departmentId = departmentId;
    }

    if (role) {
      query.role = role;
    }

    if (employmentStatus) {
      query.employmentStatus = employmentStatus;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const sortDirection = sortOrder === "asc" ? 1 : -1;
    const sortOptions: Record<string, 1 | -1> = {
      [sortBy as string]: sortDirection,
    };

    const [total, employees] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select("-password")
        .populate("departmentId", "name")
        .populate("managerId", "name email")
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    res.status(200).json({
      success: true,
      data: {
        employees,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieves a single employee by ID within the authenticated user's company.
 *
 * @route GET /api/employees/:id
 * @param {Request} req - Express request object containing employee ID param and authenticated user.
 * @param {Response} res - Express response object.
 * @param {NextFunction} next - Express next middleware function.
 */
export const getEmployeeById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const employee = await User.findOne({
      _id: id,
      companyId: req.user.companyId,
    })
      .select("-password")
      .populate("departmentId", "name")
      .populate("managerId", "name email");

    if (!employee) {
      const error = new Error("Employee not found") as CustomError;
      error.statusCode = 404;
      return next(error);
    }

    res.status(200).json({
      success: true,
      data: {
        employee,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Creates a new employee within the authenticated user's company.
 *
 * @route POST /api/employees
 * @param {Request} req - Express request object containing employee payload and authenticated user.
 * @param {Response} res - Express response object.
 * @param {NextFunction} next - Express next middleware function.
 */
export const createEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const companyId = req.user.companyId;
    const {
      name,
      email,
      password,
      role,
      designation,
      employmentType,
      employmentStatus,
      departmentId,
      managerId,
      phone,
      avatar,
      dob,
      gender,
      joinDate,
    } = req.body;

    const existingEmployee = await User.findOne({ companyId, email });
    if (existingEmployee) {
      const error = new Error(
        "Employee already exists with this email for this company"
      ) as CustomError;
      error.statusCode = 400;
      return next(error);
    }

    const createdUser = await User.create({
      companyId,
      name,
      email,
      password,
      role,
      designation,
      employmentType,
      employmentStatus,
      departmentId,
      managerId,
      phone,
      avatar,
      dob,
      gender,
      joinDate: joinDate || new Date(),
    });

    const employee = await User.findById(createdUser._id)
      .select("-password")
      .populate("departmentId", "name")
      .populate("managerId", "name email");

    res.status(201).json({
      success: true,
      data: {
        employee,
      },
    });
  } catch (error) {
    next(error);
  }
};
