"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatResponse = void 0;
const formatResponse = (success, data = null, message = "", errors = []) => {
    return {
        success,
        data,
        message,
        errors,
    };
};
exports.formatResponse = formatResponse;
//# sourceMappingURL=response.js.map