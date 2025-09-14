const express = require('express');
const router = express.Router();
const summaryController = require('../controllers/SummaryController');
const auth = require('../middleware/auth');

// Routes pour les résumés et statistiques
router.get('/financial', auth, summaryController.getFinancialSummary);
router.get('/monthly-stats', auth, summaryController.getMonthlyStats);
router.get('/budget-alerts', auth, summaryController.getBudgetAlerts);

module.exports = router;