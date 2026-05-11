import { Router } from 'express';
import { UserController } from './users.controller.js';
import { validate } from '../../middlewares/validate.js';
import { protect, restrictTo } from '../../middlewares/auth.js';
import { createUserSchema, updateUserSchema } from './users.validation.js';

const router = Router();

// Protect all routes after this middleware (requires JWT)
// Note: Uncomment when auth and DB are ready
// router.use(protect);

router.get('/me', UserController.getMe);

router
  .route('/')
  .post(
    // restrictTo('admin'), 
    validate(createUserSchema), 
    UserController.createUser
  );

router
  .route('/:id')
  .get(UserController.getUser)
  .patch(
    // restrictTo('admin'), 
    validate(updateUserSchema), 
    UserController.updateUser
  );

export default router;
