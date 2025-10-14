import { Request, Response, NextFunction } from "express";
import { Error as MongooseError } from 'mongoose';

interface MongoServerError extends Error {
    code: number;
    keyPattern?: { [key: string]: number };
    keyValue?: { [key: string]: any };
}

export class AppError extends Error {
    statusCode!: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
    }
}

export class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(message, 404);
    }
}

export class AuthError extends AppError {
    constructor(message = 'Unauthorized') {
        super(message, 401);
    }
}

export class ValidationError extends AppError {
    constructor(message = 'Validation failed') {
        super(message, 400);
    }
}

export class DuplicateKeyError extends AppError {
    constructor(message = 'Duplicate Key found') {
        super(message, 409);
    }
}

export class BadRequestError extends AppError {
    constructor(message = 'Bad request') {
        super(message, 400);
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'Request forbidden') {
        super(message, 403);
    }
}

export class TimeoutError extends AppError{
    constructor(message = 'Request timeout'){
        super(message, 408)
    }
}


export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
    if (err instanceof MongooseError.CastError) {
        const validationError = new ValidationError(
            `Invalid value "${err.value}" for field "${err.path}"`
        );
        return res.status(validationError.statusCode).json({
            error: validationError.message
        })
    }
    if (err instanceof MongooseError.ValidationError) {
        const messages = Object.values(err.errors)
            .map(error => `${error.path} : ${error.message}`);
        const validationError = new ValidationError(messages.join('. '));
        return res.status(validationError.statusCode).json({
            error: validationError.message
        });

    }
    if (err.name === 'MongoServerError' && (err as MongoServerError).code === 11000) {
        const mongoError = err as MongoServerError;
        const field = Object.keys(mongoError.keyPattern || {})[0];
        const duplicateError = new DuplicateKeyError(
            `A record with this ${field} already exists`
        );
        return res.status(duplicateError.statusCode).json({
            error: duplicateError.message
        });
    }
    

    // Default error handler with environment check
    const isProduction = process.env.NODE_ENV === 'production';
    res.status(500).json({
        error: isProduction ? 'Internal server error' : (err.message || "Internal server error")
    });
}
