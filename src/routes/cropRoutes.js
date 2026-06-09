import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { verifyToken } from '../middleware/authentication.js';
import { getAllCrops, getCropById, createCrop, updateCrop, deleteCrop } from '../controllers/cropController.js';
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

router.get('/', secured, [query('farmId').optional().isInt().withMessage('farmId must be a number')], validateRequest, getAllCrops);
router.get('/:id', secured, [param('id').isInt().withMessage('Crop ID must be a number')], validateRequest, getCropById);
router.post(
  '/',
  secured,
  [
    body('farmId').isInt().withMessage('farmId is required and must be a number'),
    body('name').notEmpty().withMessage('Crop name is required')
  ],
  validateRequest,
  createCrop
);
router.put('/:id', secured, [param('id').isInt().withMessage('Crop ID must be a number')], validateRequest, updateCrop);
router.delete('/:id', secured, [param('id').isInt().withMessage('Crop ID must be a number')], validateRequest, deleteCrop);

export default router;
