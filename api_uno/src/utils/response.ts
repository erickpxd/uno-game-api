import { ApiResponse } from "../types";

export const formatResponse = <T = any>(
  success: boolean,
  data: T | null = null,
  message: string = "",
  errors: string[] = []
): ApiResponse<T> => {
  return {
    success,
    data,
    message,
    errors,
  };
};

// Helper for error responses compatible with E2E tests
export const formatErrorResponse = <T = any>(
  message: string = "",
  errors: string[] = []
): ApiResponse<T> => {
  return {
    success: false,
    data: null,
    message,
    errors,
    error: errors.length > 0 ? errors[0] : message, // Add 'error' property for E2E test compatibility
  } as any;
};

// Helper for error responses for unit tests (without 'error' property)
export const formatErrorResponseUnit = <T = any>(
  message: string = "",
  errors: string[] = []
): ApiResponse<T> => {
  return {
    success: false,
    data: null,
    message,
    errors,
  };
};
