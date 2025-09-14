const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/ExpenseController');
const validation = require('../middleware/validation');
const auth = require('../middleware/auth');

// Routes pour les dépenses
router.get('/', auth, expenseController.getExpenses);
router.get('/summary', auth, expenseController.getExpensesSummary);
router.get('/by-category', auth, expenseController.getExpensesByCategory);
router.get('/:id', auth, expenseController.getExpense);
router.post('/', auth, validation.validateTransaction, expenseController.createExpense);
router.put('/:id', auth, expenseController.updateExpense);
router.delete('/:id', auth, expenseController.deleteExpense);

module.exports = router;