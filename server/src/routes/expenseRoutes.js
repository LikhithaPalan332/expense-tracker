const express = require('express');
const ctrl = require('../controllers/expenseController');
const { handleValidation, expenseRules, idRule, filterRules } = require('../middleware/validate');

const router = express.Router();

// '/summary' must come BEFORE '/:id', otherwise "summary" is treated as an id
router.get('/summary', filterRules, handleValidation, ctrl.getSummary);

router.route('/')
  .get(filterRules, handleValidation, ctrl.getExpenses)
  .post(expenseRules, handleValidation, ctrl.createExpense);

router.route('/:id')
  .put(idRule, expenseRules, handleValidation, ctrl.updateExpense)
  .delete(idRule, handleValidation, ctrl.deleteExpense);

module.exports = router;