const express = require('express');
const router = express.Router();
const incomeController = require('../controllers/IncomeController');
const validation = require('../middleware/validation');
const auth = require('../middleware/auth');

// Routes pour les revenus
router.get('/', auth, incomeController.getIncomes);
router.get('/summary', auth, incomeController.getIncomesSummary);
router.get('/by-category', auth, incomeController.getIncomesByCategory);
router.get('/:id', auth, incomeController.getIncome);
router.post('/', auth, validation.validateTransaction, incomeController.createIncome);
router.put('/:id', auth, incomeController.updateIncome);
router.delete('/:id', auth, incomeController.deleteIncome);

module.exports = router;