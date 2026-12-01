import bcrypt from 'bcryptjs';
import { BaseService } from './BaseService';
import { UnauthorizedError } from '../utils/AppError';
const JwtService = require('./JwtService');

export class AuthService extends BaseService<any> {
  private userRepo: any;

  constructor(userRepository: any) {
    super(userRepository);
    this.userRepo = userRepository;
  }

  async login(
    email: string,
    password: string,
    rememberMe: boolean = true
  ): Promise<{ user: any; token: string }> {
    const userRecord = await this.userRepo.findByEmail(email);
    if (!userRecord || !userRecord.isActive) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const user = {
      id: userRecord.id,
      fullName: userRecord.fullName,
      email: userRecord.email,
      role: userRecord.role
    };

    const token = JwtService.signToken(user, rememberMe);
    return { user, token };
  }
}

module.exports = AuthService;
