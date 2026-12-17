import { Request, Response, NextFunction } from "express";
import { ZodError, ZodSchema } from "zod";
import { CustomError } from "./errorHandler";

type RequestPart = "body" | "query" | "params";

/**
 * Internal helper to validate a specific part of the Express request against a Zod schema.
 */
const createRequestValidator = (schema: ZodSchema, part: RequestPart) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = await schema.parseAsync(req[part]);
      (req as any)[part] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join(", ");
        const err = new Error(errorMessages || "Validation error") as CustomError;
        err.statusCode = 400;
        return next(err);
      }
      return next(error);
    }
  };
};

/**
 * Middleware factory to validate incoming request bodies against a Zod schema.
 * Replaces req.body with the sanitized parsed data on success, or forwards
 * a structured 400 Bad Request error to the global errorHandler on validation failure.
 *
 * @param {ZodSchema} schema - The Zod schema to validate req.body against.
 * @returns {(req: Request, res: Response, next: NextFunction) => Promise<void>} Express middleware function.
 *
 * @example
 * const registerSchema = z.object({ email: z.string().email(), password: z.string().min(8) });
 * router.post("/register", validate(registerSchema), registerUser);
 */
export const validate = (schema: ZodSchema) => createRequestValidator(schema, "body");

/**
 * Middleware factory to validate incoming request query parameters against a Zod schema.
 * Replaces req.query with the sanitized parsed data on success, or forwards
 * a structured 400 Bad Request error to the global errorHandler on validation failure.
 *
 * @param {ZodSchema} schema - The Zod schema to validate req.query against.
 * @returns {(req: Request, res: Response, next: NextFunction) => Promise<void>} Express middleware function.
 */
export const validateQuery = (schema: ZodSchema) => createRequestValidator(schema, "query");

/**
 * Middleware factory to validate incoming route parameters against a Zod schema.
 * Replaces req.params with the sanitized parsed data on success, or forwards
 * a structured 400 Bad Request error to the global errorHandler on validation failure.
 *
 * @param {ZodSchema} schema - The Zod schema to validate req.params against.
 * @returns {(req: Request, res: Response, next: NextFunction) => Promise<void>} Express middleware function.
 */
export const validateParams = (schema: ZodSchema) => createRequestValidator(schema, "params");

