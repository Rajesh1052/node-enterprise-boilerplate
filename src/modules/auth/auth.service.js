import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../users/users.repository.js';
import { UserService } from '../users/users.service.js';
import { AppError } from '../../utils/AppError.js';
import { config } from '../../config/index.js';

export class AuthService {
  static generateToken(id, type = 'access') {
    const secret = type === 'access' ? config.JWT_SECRET : config.JWT_REFRESH_SECRET;
    const expiresIn = type === 'access' ? config.JWT_EXPIRES_IN : config.JWT_REFRESH_EXPIRES_IN;
    
    return jwt.sign({ id }, secret, { expiresIn });
  }

  static async register(userData) {
    // We delegate user creation to the UserService
    const user = await UserService.createUser({ ...userData, role: 'user' });
    const accessToken = this.generateToken(user.id, 'access');
    const refreshToken = this.generateToken(user.id, 'refresh');

    return { user, accessToken, refreshToken };
  }

  static async login(email, password) {
    const user = await UserRepository.findByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new AppError('Incorrect email or password', 401);
    }

    const accessToken = this.generateToken(user.id, 'access');
    const refreshToken = this.generateToken(user.id, 'refresh');

    delete user.password;
    return { user, accessToken, refreshToken };
  }
}
