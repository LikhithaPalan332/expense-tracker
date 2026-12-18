const { body, param, query, validationResult } = require('express-validator');
const { CATEGORIES } = require('../models/Expense');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const expenseRules = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a number greater than 0').bail().custom((v) => /^\d+(\.\d{1,2})?$/.test(String(v))).withMessage('Amount can have at most 2 decimal places').toFloat(),  
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('date').optional().isISO8601({strict:true}).withMessage('Date must be a valid ISO date'),
  body('note').optional().trim().isLength({ max: 500 }).withMessage('Note cannot exceed 500 characters'),
];

const idRule = [param('id').isMongoId().withMessage('Invalid expense id')];

const filterRules = [
  query('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
  query('month')
  .optional()
  .matches(/^(19|20)\d{2}-(0[1-9]|1[0-2])$/)
  .withMessage('Month must be in YYYY-MM format (years 1900-2099)'),
];

module.exports = { handleValidation, expenseRules, idRule, filterRules };