import { Request, Response } from "express";
import { AuthService } from "../services/authService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { formatResponse } from "../utils/response";

export class AuthController {
  // 1. Register user
  register = async (req: Request, res: Response) => {
    try {
      const { username, email, password } = req.body;

      // Validate required fields
      if (!username || !email || !password) {
        return res
          .status(400)
          .json(
            formatResponse(false, null, "", [
              "Username, email, and password are required",
            ])
          );
      }

      const result = await AuthService.registerUser({
        username,
        email,
        password,
      });

      return res
        .status(201)
        .json(formatResponse(true, result, "User registered successfully"));
    } catch (error: any) {
      if (error.message === "User already exists") {
        return res
          .status(400)
          .json(formatResponse(false, null, "", ["User already exists"]));
      }

      console.error("Registration error:", error);
      return res
        .status(500)
        .json(formatResponse(false, null, "", ["Internal server error"]));
    }
  };

  // 2. Login user
  login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        return res
          .status(400)
          .json(
            formatResponse(false, null, "", ["Email and password are required"])
          );
      }

      const result = await AuthService.loginUser({ email, password });

      return res
        .status(200)
        .json(formatResponse(true, result, "Login successful"));
    } catch (error: any) {
      if (error.message === "Invalid credentials") {
        return res
          .status(401)
          .json(formatResponse(false, null, "", ["Invalid credentials"]));
      }

      console.error("Login error:", error);
      return res
        .status(500)
        .json(formatResponse(false, null, "", ["Internal server error"]));
    }
  };

  // 3. Logout user
  logout = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

      if (!token) {
        return res
          .status(401)
          .json(formatResponse(false, null, "", ["Access token is required"]));
      }

      const result = await AuthService.logoutUser(token);

      return res
        .status(200)
        .json(formatResponse(true, result, "User logged out successfully"));
    } catch (error: any) {
      console.error("Logout error:", error);
      return res
        .status(500)
        .json(formatResponse(false, null, "", ["Internal server error"]));
    }
  };

  // 4. Get user profile
  getProfile = async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res
          .status(401)
          .json(formatResponse(false, null, "", ["User not authenticated"]));
      }

      const userProfile = await AuthService.getUserProfile(req.user.userId);

      return res
        .status(200)
        .json(
          formatResponse(
            true,
            userProfile,
            "User profile retrieved successfully"
          )
        );
    } catch (error: any) {
      if (error.message === "User not found") {
        return res
          .status(404)
          .json(formatResponse(false, null, "", ["User not found"]));
      }

      console.error("Get profile error:", error);
      return res
        .status(500)
        .json(formatResponse(false, null, "", ["Internal server error"]));
    }
  };
}
