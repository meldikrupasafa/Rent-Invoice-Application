const RateLimitConfig = require('../config/RateLimitConfig');

export class RateLimitMiddleware {
  static api = RateLimitConfig.getApiLimiter();
  static auth = RateLimitConfig.getAuthLimiter();
  static pdf = RateLimitConfig.getPdfLimiter();
}

module.exports = RateLimitMiddleware;
