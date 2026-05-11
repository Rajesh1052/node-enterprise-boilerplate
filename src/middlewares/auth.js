import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { config } from '../config/index.js';
import { getMySQLPool } from '../database/mysql.js';

/**
 * Middleware to protect routes: verifies JWT and attaches user to req
 */
export const protect = catchAsync(async (req, res, next) => {
  // 1) Getting token and check if it's there
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  // 2) Verification token
  const decoded = await promisify(jwt.verify)(token, config.JWT_SECRET);

  // 3) Check if user still exists
  const pool = getMySQLPool();
  const [rows] = await pool.query('SELECT id, role, password_changed_at FROM users WHERE id = ?', [decoded.id]);
  const currentUser = rows[0];

  if (!currentUser) {
    return next(new AppError('The user belonging to this token does no longer exist.', 401));
  }

  // 4) Check if user changed password after the token was issued
  if (currentUser.password_changed_at) {
    const changedTimestamp = parseInt(new Date(currentUser.password_changed_at).getTime() / 1000, 10);
    if (decoded.iat < changedTimestamp) {
      return next(new AppError('User recently changed password! Please log in again.', 401));
    }
  }

  // GRANT ACCESS TO PROTECTED ROUTE
  req.user = currentUser;
  next();
});

/**
 * Middleware for Role Based Access Control
 * @param {...string} roles - allowed roles (e.g., 'admin', 'lead-guide')
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    // roles is an array ['admin', 'lead-guide']. req.user.role is 'user'
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};
