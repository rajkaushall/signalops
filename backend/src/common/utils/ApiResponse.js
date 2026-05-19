// src/common/utils/ApiResponse.js
// A standard response wrapper.
// Why: Every API response should have a consistent shape.
// Frontend developers can reliably check response.success
// and response.data without guessing the structure.

class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}

module.exports = ApiResponse;