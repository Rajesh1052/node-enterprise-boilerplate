import { AuthService } from './auth.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/apiResponse.js';
import { config } from '../../config/index.js';

const sendTokenResponse = (res, statusCode, message, user, accessToken, refreshToken) => {
  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
  };

  res.cookie('jwt', accessToken, cookieOptions);

  sendResponse(res, statusCode, message, {
    user,
    accessToken,
    refreshToken,
  });
};

export class AuthController {
  static register = catchAsync(async (req, res) => {
    const { user, accessToken, refreshToken } = await AuthService.register(req.body);
    sendTokenResponse(res, 201, 'Registration successful', user, accessToken, refreshToken);
  });

  static login = catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await AuthService.login(email, password);
    sendTokenResponse(res, 200, 'Login successful', user, accessToken, refreshToken);
  });

  static logout = catchAsync(async (req, res) => {
    res.cookie('jwt', 'loggedout', {
      expires: new Date(Date.now() + 10 * 1000), // expires in 10 seconds
      httpOnly: true,
    });
    sendResponse(res, 200, 'Logged out successfully');
  });
}
