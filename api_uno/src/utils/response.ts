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
