import { UserService } from './users.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/apiResponse.js';

export class UserController {
  static createUser = catchAsync(async (req, res) => {
    const user = await UserService.createUser(req.body);
    sendResponse(res, 201, 'User created successfully', { user });
  });

  static getUser = catchAsync(async (req, res) => {
    const user = await UserService.getUserById(req.params.id);
    sendResponse(res, 200, 'User retrieved successfully', { user });
  });

  static getMe = catchAsync(async (req, res) => {
    // req.user is set by auth middleware
    const user = await UserService.getUserById(req.user.id);
    sendResponse(res, 200, 'Current user retrieved', { user });
  });

  static updateUser = catchAsync(async (req, res) => {
    const user = await UserService.updateUser(req.params.id, req.body);
    sendResponse(res, 200, 'User updated successfully', { user });
  });
}
