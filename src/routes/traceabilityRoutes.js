import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { verifyToken } from '../middleware/authentication.js';
import {
  getAllTraceRecords,
  getTraceRecordById,
  getTraceRecordByBatchNumber,
  createTraceRecord,
  updateTraceRecord,
  deleteTraceRecord
} from '../controllers/traceabilityController.js';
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

router.get('/', secured, [query('cropId').optional().isInt().withMessage('cropId must be a number')], validateRequest, getAllTraceRecords);
router.get('/batch/:batchNumber', getTraceRecordByBatchNumber);
router.get('/:id', secured, [param('id').isInt().withMessage('Traceability ID must be a number')], validateRequest, getTraceRecordById);
router.post(
  '/',
  secured,
  [
    body('cropId').isInt().withMessage('cropId is required and must be a number'),
    body('batchNumber').notEmpty().withMessage('batchNumber is required')
  ],
  validateRequest,
  createTraceRecord
);
router.put('/:id', secured, [param('id').isInt().withMessage('Traceability ID must be a number')], validateRequest, updateTraceRecord);
router.delete('/:id', secured, [param('id').isInt().withMessage('Traceability ID must be a number')], validateRequest, deleteTraceRecord);

export default router;
