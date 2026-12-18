const { Expense } = require('../models/Expense');

// Wraps async handlers so any thrown error reaches the error middleware
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Builds a MongoDB filter from ?category=Food&month=2026-12
const buildFilter = ({ category, month }) => {
  const filter = {};
  if (category) filter.category = category;
  if (month) {
    const [year, m] = month.split('-').map(Number);
    filter.date = {
      $gte: new Date(Date.UTC(year, m - 1, 1)),
      $lt: new Date(Date.UTC(year, m, 1)),
    };
  }
  return filter;
};

const getExpenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

const createExpense = asyncHandler(async (req, res) => {
  const { title, amount, category, date, note } = req.body;
  const expense = await Expense.create({ title, amount, category, date, note });
  res.status(201).json(expense);
});

const updateExpense = asyncHandler(async (req, res) => {
  const { title, amount, category, date, note } = req.body;
  const expense = await Expense.findByIdAndUpdate(
    req.params.id,
    { title, amount, category, date, note },
    { returnDocument: 'after', runValidators: true }
  );
  if (!expense) {
    const err = new Error('Expense not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(expense);
});

const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) {
    const err = new Error('Expense not found');
    err.statusCode = 404;
    throw err;
  }
  res.json({ message: 'Expense deleted', id: expense._id });
});

const getSummary = asyncHandler(async (req, res) => {
  const byCategory = await Expense.aggregate([
    { $match: buildFilter(req.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);

  const round = (n) => Math.round(n * 100) / 100;
  res.json({
    total: round(byCategory.reduce((sum, c) => sum + c.total, 0)),
    count: byCategory.reduce((sum, c) => sum + c.count, 0),
    byCategory: byCategory.map((c) => ({ category: c._id, total: round(c.total), count: c.count })),
  });
});

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, getSummary };