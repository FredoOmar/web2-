const db = require('../config/database');
const { formatCurrency } = require('./helpers');

// Service pour gérer les alertes de budget
const BudgetAlerts = {
  // Vérifier les dépassements de budget
  checkBudgetAlerts: (userId, callback) => {
    const query = `
      SELECT 
        c.id as category_id,
        c.name as category_name,
        c.color as category_color,
        COALESCE(SUM(e.amount), 0) as total_spent,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE user_id = ? AND DATE_FORMAT(date, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')) as total_monthly_expenses,
        (SELECT COALESCE(SUM(amount), 0) FROM incomes WHERE user_id = ? AND DATE_FORMAT(date, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')) as total_monthly_income
      FROM categories c
      LEFT JOIN expenses e ON c.id = e.category_id AND e.user_id = ? AND DATE_FORMAT(e.date, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')
      WHERE c.type = 'expense' AND (c.user_id = ? OR c.user_id IS NULL)
      GROUP BY c.id, c.name, c.color
    `;
    
    db.query(query, [userId, userId, userId, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      
      const totalMonthlyIncome = results[0]?.total_monthly_income || 0;
      const totalMonthlyExpenses = results[0]?.total_monthly_expenses || 0;
      
      // Calculer les alertes
      const alerts = [];
      
      // Alerte pour les dépenses totales
      if (totalMonthlyExpenses > 0 && totalMonthlyIncome > 0) {
        const expenseRatio = (totalMonthlyExpenses / totalMonthlyIncome) * 100;
        
        if (expenseRatio > 90) {
          alerts.push({
            type: 'danger',
            message: `Vos dépenses représentent ${expenseRatio.toFixed(0)}% de vos revenus ce mois-ci!`,
            category: 'Général'
          });
        } else if (expenseRatio > 70) {
          alerts.push({
            type: 'warning',
            message: `Vos dépenses représentent ${expenseRatio.toFixed(0)}% de vos revenus ce mois-ci.`,
            category: 'Général'
          });
        }
      }
      
      // Alertes par catégorie (simplifié)
      results.forEach(category => {
        if (category.total_spent > 0 && totalMonthlyIncome > 0) {
          const categoryRatio = (category.total_spent / totalMonthlyIncome) * 100;
          
          if (categoryRatio > 30) {
            alerts.push({
              type: 'warning',
              message: `Vous avez dépensé ${formatCurrency(category.total_spent)} (${categoryRatio.toFixed(0)}% de vos revenus) dans la catégorie ${category.category_name} ce mois-ci.`,
              category: category.category_name
            });
          }
        }
      });
      
      callback(null, {
        alerts,
        total_monthly_income: totalMonthlyIncome,
        total_monthly_expenses: totalMonthlyExpenses,
        formatted_income: formatCurrency(totalMonthlyIncome),
        formatted_expenses: formatCurrency(totalMonthlyExpenses)
      });
    });
  },
  
  // Définir un budget pour une catégorie
  setCategoryBudget: (userId, categoryId, budgetAmount, callback) => {
    // Dans une implémentation complète, vous auriez une table budgets
    // Pour cet exemple, nous allons simplement retourner un succès
    callback(null, { message: 'Budget défini avec succès' });
  },
  
  // Récupérer les budgets définis
  getCategoryBudgets: (userId, callback) => {
    // Dans une implémentation complète, vous récupéreriez les budgets depuis la table budgets
    // Pour cet exemple, nous retournons un tableau vide
    callback(null, []);
  }
};

module.exports = BudgetAlerts;
