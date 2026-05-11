import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { UserRepository } from './users.repository.js';
import { AppError } from '../../utils/AppError.js';

export class UserService {
  static async createUser(userData) {
    const existingUser = await UserRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }

    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const userId = crypto.randomUUID();

    await UserRepository.create({
      id: userId,
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'user',
    });

    // Example of using Mongo for activity logging side-by-side
    // try { await UserRepository.logUserActivity(userId, 'Account Created'); } catch(e) {}

    return { id: userId, name: userData.name, email: userData.email, role: userData.role || 'user' };
  }

  static async getUserById(id) {
    const user = await UserRepository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    delete user.password;
    return user;
  }

  static async updateUser(id, updateData) {
    const user = await UserRepository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    await UserRepository.update(id, updateData);
    return { ...user, ...updateData };
  }
}
