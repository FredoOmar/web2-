const db = require('../config/database');
const { formatCurrency } = require('../utils/helpers');

// Récupérer le résumé financier
exports.getFinancialSummary = (req, res) => {
  try {
    const user_id = req.userId;
    const { start_date, end_date } = req.query;
    
    let dateCondition = '';
    let queryParams = [user_id, user_id];
    
    if (start_date && end_date) {
      dateCondition = 'AND date BETWEEN ? AND ?';
      queryParams.push(start_date, end_date, start_date, end_date);
    } else {
      // Par défaut, le mois en cours
      const currentDate = new Date();
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        .toISOString().split('T')[0];
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        .toISOString().split('T')[0];
      
      dateCondition = 'AND date BETWEEN ? AND ?';
      queryParams.push(firstDay, lastDay, firstDay, lastDay);
    }
    
    const query = `
      SELECT 
        COALESCE((
          SELECT SUM(amount) 
          FROM incomes 
          WHERE user_id = ? ${dateCondition.substring(0, 13)}
        ), 0) as total_income,
        COALESCE((
          SELECT SUM(amount) 
          FROM expenses 
          WHERE user_id = ? ${dateCondition.substring(13)}
        ), 0) as total_expense,
        COALESCE((
          SELECT SUM(amount) 
          FROM incomes 
          WHERE user_id = ? ${dateCondition.substring(0, 13)}
        ), 0) - COALESCE((
          SELECT SUM(amount) 
          FROM expenses 
          WHERE user_id = ? ${dateCondition.substring(13)}
        ), 0) as balance
    `;
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération du résumé financier' });
      }
      
      const summary = results[0];
      summary.formatted_income = formatCurrency(summary.total_income);
      summary.formatted_expense = formatCurrency(summary.total_expense);
      summary.formatted_balance = formatCurrency(summary.balance);
      
      res.json(summary);
    });
  } catch (error) {
    console.error('Erreur summary:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les statistiques mensuelles
exports.getMonthlyStats = (req, res) => {
  try {
    const user_id = req.userId;
    const { months = 6 } = req.query;
    
    const query = `
      SELECT 
        DATE_FORMAT(date, '%Y-%m') as month,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM (
        SELECT date, amount, 'income' as type FROM incomes WHERE user_id = ?
        UNION ALL
        SELECT date, amount, 'expense' as type FROM expenses WHERE user_id = ?
      ) transactions
      WHERE date >= DATE_SUB(NOW(), INTERVAL ? MONTH)
      GROUP BY DATE_FORMAT(date, '%Y-%m')
      ORDER BY month ASC
    `;
    
    db.query(query, [user_id, user_id, parseInt(months)], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques mensuelles' });
      }
      
      // Formater les résultats
      const stats = results.map(stat => ({
        ...stat,
        formatted_income: formatCurrency(stat.income),
        formatted_expense: formatCurrency(stat.expense),
        balance: stat.income - stat.expense,
        formatted_balance: formatCurrency(stat.income - stat.expense)
      }));
      
      res.json(stats);
    });
  } catch (error) {
    console.error('Erreur summary:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les alertes de budget
exports.getBudgetAlerts = (req, res) => {
  try {
    const user_id = req.userId;
    
    // Pour cet exemple, nous définissons un seuil simple à 80% du budget
    // Dans une application réelle, vous auriez une table de budgets avec des seuils personnalisés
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
    
    db.query(query, [user_id, user_id, user_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des alertes de budget' });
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
      
      res.json({
        alerts,
        total_monthly_income: totalMonthlyIncome,
        total_monthly_expenses: totalMonthlyExpenses,
        formatted_income: formatCurrency(totalMonthlyIncome),
        formatted_expenses: formatCurrency(totalMonthlyExpenses)
      });
    });
  } catch (error) {
    console.error('Erreur summary:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};