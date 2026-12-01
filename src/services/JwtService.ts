import jwt, { SignOptions } from 'jsonwebtoken';
import { CookieOptions, Request } from 'express';
const EnvConfig = require('../config/EnvConfig');

export interface IJwtUserPayload {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export class JwtService {
  static readonly COOKIE_NAME = 'auth_token';
  private static readonly FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;

  private static getSecret(): string {
    const env = EnvConfig.get();
    return env.JWT_SECRET || env.SESSION_SECRET;
  }

  /**
   * Signs a stateless JWT token for an authenticated user.
   */
  static signToken(payload: IJwtUserPayload, rememberMe: boolean = true): string {
    const env = EnvConfig.get();
    const tokenPayload: IJwtUserPayload = {
      id: payload.id,
      fullName: payload.fullName,
      email: payload.email,
      role: payload.role
    };

    const expiresIn = (rememberMe ? env.JWT_EXPIRES_IN || '15d' : '1d') as SignOptions['expiresIn'];
    return jwt.sign(tokenPayload, this.getSecret(), {
      algorithm: 'HS256',
      expiresIn
    });
  }

  /**
   * Verifies a JWT string and returns the decoded user payload, or null if invalid/expired.
   */
  static verifyToken(token: string): IJwtUserPayload | null {
    if (!token) return null;
    try {
      const decoded = jwt.verify(token, this.getSecret()) as jwt.JwtPayload;
      if (!decoded || !decoded.id || !decoded.email) {
        return null;
      }
      return {
        id: String(decoded.id),
        fullName: String(decoded.fullName || ''),
        email: String(decoded.email),
        role: String(decoded.role || 'admin')
      };
    } catch {
      return null;
    }
  }

  /**
   * Extracts JWT from Authorization Bearer header or HTTP-only cookie.
   */
  static extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const bearerToken = authHeader.slice(7).trim();
      if (bearerToken) return bearerToken;
    }

    const cookieToken = req.cookies?.[this.COOKIE_NAME];
    if (typeof cookieToken === 'string' && cookieToken.trim()) {
      return cookieToken.trim();
    }

    return null;
  }

  /**
   * Returns HTTP-only cookie options tailored for both local HTTP and proxied HTTPS (Render).
   */
  static getCookieOptions(req: Request, rememberMe: boolean): CookieOptions {
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    return {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      ...(rememberMe ? { maxAge: this.FIFTEEN_DAYS_MS } : {})
    };
  }
}

module.exports = JwtService;
