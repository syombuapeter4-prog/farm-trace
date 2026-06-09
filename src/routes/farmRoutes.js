import express from 'express';
import { body, param, validationResult } from 'express-validator';
import { verifyToken } from '../middleware/authentication.js';
import { getAllFarms, getFarmById, createFarm, updateFarm, deleteFarm } from '../controllers/farmController.js';
import { ValidationError } from '../middleware/errorHandler.js';

const router = express.Router();
const secured = [verifyToken];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ValidationError(errors.array().map((error) => `${error.param}: ${error.msg}`).join(', ')));
  }
  next();
};

router.get('/', secured, getAllFarms);
router.get('/:id', secured, [param('id').isInt().withMessage('Farm ID must be a number')], validateRequest, getFarmById);
router.post(
  '/',
  secured,
  [body('name').notEmpty().withMessage('Farm name is required')],
  validateRequest,
  createFarm
);
router.put(
  '/:id',
  secured,
  [param('id').isInt().withMessage('Farm ID must be a number')],
  validateRequest,
  updateFarm
);
router.delete('/:id', secured, [param('id').isInt().withMessage('Farm ID must be a number')], validateRequest, deleteFarm);

export default router;
