import { formatResponse } from "../../utils/response";

describe("Response Utils", () => {
  describe("formatResponse", () => {
    it("should format successful response with data", () => {
      const data = { id: "123", name: "Test" };
      const message = "Success message";
      
      const result = formatResponse(true, data, message);
      
      expect(result).toEqual({
        success: true,
        data: data,
        message: message,
        errors: []
      });
    });

    it("should format successful response without data", () => {
      const message = "Success message";
      
      const result = formatResponse(true, null, message);
      
      expect(result).toEqual({
        success: true,
        data: null,
        message: message,
        errors: []
      });
    });

    it("should format error response with errors", () => {
      const message = "Error message";
      const errors = ["Error 1", "Error 2"];
      
      const result = formatResponse(false, null, message, errors);
      
      expect(result).toEqual({
        success: false,
        data: null,
        message: message,
        errors: errors
      });
    });

    it("should format error response without errors", () => {
      const message = "Error message";
      
      const result = formatResponse(false, null, message);
      
      expect(result).toEqual({
        success: false,
        data: null,
        message: message,
        errors: []
      });
    });

    it("should handle empty errors array", () => {
      const message = "Success message";
      
      const result = formatResponse(true, null, message, []);
      
      expect(result).toEqual({
        success: true,
        data: null,
        message: message,
        errors: []
      });
    });
  });


});
