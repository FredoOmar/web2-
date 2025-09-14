const db = require('../config/database');
const { formatCurrency } = require('../utils/helpers');

// Créer une dépense
exports.createExpense = (req, res) => {
  try {
    const { amount, description, category_id, date } = req.body;
    const user_id = req.userId;
    
    // Validation des champs
    if (!amount || !category_id) {
      return res.status(400).json({ error: 'Le montant et la catégorie sont obligatoires' });
    }
    
    const insertQuery = `
      INSERT INTO expenses (user_id, amount, description, category_id, date) 
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const expenseDate = date || new Date().toISOString().split('T')[0];
    
    db.query(insertQuery, [user_id, amount, description, category_id, expenseDate], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la création de la dépense' });
      }
      
      // Récupérer la dépense créée avec les détails de la catégorie
      const selectQuery = `
        SELECT e.*, c.name as category_name, c.color as category_color 
        FROM expenses e 
        LEFT JOIN categories c ON e.category_id = c.id 
        WHERE e.id = ?
      `;
      
      db.query(selectQuery, [results.insertId], (err, expenseResults) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la récupération de la dépense' });
        }
        
        const expense = expenseResults[0];
        expense.formatted_amount = formatCurrency(expense.amount);
        
        res.status(201).json({
          message: 'Dépense créée avec succès',
          expense
        });
      });
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les dépenses d'un utilisateur
exports.getExpenses = (req, res) => {
  try {
    const user_id = req.userId;
    const { page = 1, limit = 10, category_id, start_date, end_date } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT e.*, c.name as category_name, c.color as category_color 
      FROM expenses e 
      LEFT JOIN categories c ON e.category_id = c.id 
      WHERE e.user_id = ?
    `;
    let queryParams = [user_id];
    
    // Filtres optionnels
    if (category_id) {
      query += ' AND e.category_id = ?';
      queryParams.push(category_id);
    }
    
    if (start_date) {
      query += ' AND e.date >= ?';
      queryParams.push(start_date);
    }
    
    if (end_date) {
      query += ' AND e.date <= ?';
      queryParams.push(end_date);
    }
    
    query += ' ORDER BY e.date DESC, e.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), offset);
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des dépenses' });
      }
      
      // Formater les montants
      const expenses = results.map(expense => ({
        ...expense,
        formatted_amount: formatCurrency(expense.amount)
      }));
      
      // Compter le total pour la pagination
      let countQuery = 'SELECT COUNT(*) as total FROM expenses WHERE user_id = ?';
      let countParams = [user_id];
      
      if (category_id) {
        countQuery += ' AND category_id = ?';
        countParams.push(category_id);
      }
      
      if (start_date) {
        countQuery += ' AND date >= ?';
        countParams.push(start_date);
      }
      
      if (end_date) {
        countQuery += ' AND date <= ?';
        countParams.push(end_date);
      }
      
      db.query(countQuery, countParams, (err, countResults) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors du comptage des dépenses' });
        }
        
        res.json({
          expenses,
          total: countResults[0].total,
          page: parseInt(page),
          totalPages: Math.ceil(countResults[0].total / limit)
        });
      });
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer une dépense spécifique
exports.getExpense = (req, res) => {
  try {
    const user_id = req.userId;
    const expense_id = req.params.id;
    
    const query = `
      SELECT e.*, c.name as category_name, c.color as category_color 
      FROM expenses e 
      LEFT JOIN categories c ON e.category_id = c.id 
      WHERE e.id = ? AND e.user_id = ?
    `;
    
    db.query(query, [expense_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération de la dépense' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Dépense non trouvée' });
      }
      
      const expense = results[0];
      expense.formatted_amount = formatCurrency(expense.amount);
      
      res.json(expense);
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour une dépense
exports.updateExpense = (req, res) => {
  try {
    const user_id = req.userId;
    const expense_id = req.params.id;
    const { amount, description, category_id, date } = req.body;
    
    const query = `
      UPDATE expenses 
      SET amount = ?, description = ?, category_id = ?, date = ?
      WHERE id = ? AND user_id = ?
    `;
    
    db.query(query, [amount, description, category_id, date, expense_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour de la dépense' });
      }
      
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Dépense non trouvée' });
      }
      
      // Récupérer la dépense mise à jour
      const selectQuery = `
        SELECT e.*, c.name as category_name, c.color as category_color 
        FROM expenses e 
        LEFT JOIN categories c ON e.category_id = c.id 
        WHERE e.id = ?
      `;
      
      db.query(selectQuery, [expense_id], (err, expenseResults) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la récupération de la dépense' });
        }
        
        const expense = expenseResults[0];
        expense.formatted_amount = formatCurrency(expense.amount);
        
        res.json({
          message: 'Dépense mise à jour avec succès',
          expense
        });
      });
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer une dépense
exports.deleteExpense = (req, res) => {
  try {
    const user_id = req.userId;
    const expense_id = req.params.id;
    
    const query = 'DELETE FROM expenses WHERE id = ? AND user_id = ?';
    
    db.query(query, [expense_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression de la dépense' });
      }
      
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Dépense non trouvée' });
      }
      
      res.json({ message: 'Dépense supprimée avec succès' });
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer le total des dépenses par période
exports.getExpensesSummary = (req, res) => {
  try {
    const user_id = req.userId;
    const { period = 'month', start_date, end_date } = req.query;
    
    let dateCondition = '';
    let queryParams = [user_id];
    
    if (start_date && end_date) {
      dateCondition = 'AND date BETWEEN ? AND ?';
      queryParams.push(start_date, end_date);
    } else {
      // Par défaut, le mois en cours
      const currentDate = new Date();
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        .toISOString().split('T')[0];
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        .toISOString().split('T')[0];
      
      dateCondition = 'AND date BETWEEN ? AND ?';
      queryParams.push(firstDay, lastDay);
    }
    
    const query = `
      SELECT 
        SUM(amount) as total_amount,
        COUNT(*) as total_count,
        AVG(amount) as average_amount,
        MIN(amount) as min_amount,
        MAX(amount) as max_amount
      FROM expenses 
      WHERE user_id = ? ${dateCondition}
    `;
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération du résumé des dépenses' });
      }
      
      const summary = results[0];
      summary.total_amount = summary.total_amount || 0;
      summary.formatted_total = formatCurrency(summary.total_amount);
      summary.formatted_average = formatCurrency(summary.average_amount || 0);
      summary.formatted_min = formatCurrency(summary.min_amount || 0);
      summary.formatted_max = formatCurrency(summary.max_amount || 0);
      
      res.json(summary);
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les dépenses par catégorie
exports.getExpensesByCategory = (req, res) => {
  try {
    const user_id = req.userId;
    const { start_date, end_date } = req.query;
    
    let dateCondition = '';
    let queryParams = [user_id];
    
    if (start_date && end_date) {
      dateCondition = 'AND e.date BETWEEN ? AND ?';
      queryParams.push(start_date, end_date);
    } else {
      // Par défaut, le mois en cours
      const currentDate = new Date();
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        .toISOString().split('T')[0];
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        .toISOString().split('T')[0];
      
      dateCondition = 'AND e.date BETWEEN ? AND ?';
      queryParams.push(firstDay, lastDay);
    }
    
    const query = `
      SELECT 
        c.id as category_id,
        c.name as category_name,
        c.color as category_color,
        COUNT(e.id) as transaction_count,
        SUM(e.amount) as total_amount
      FROM categories c
      LEFT JOIN expenses e ON c.id = e.category_id AND e.user_id = ? ${dateCondition}
      WHERE c.type = 'expense' AND (c.user_id = ? OR c.user_id IS NULL)
      GROUP BY c.id, c.name, c.color
      ORDER BY total_amount DESC
    `;
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des dépenses par catégorie' });
      }
      
      // Formater les montants
      const categories = results.map(category => ({
        ...category,
        total_amount: category.total_amount || 0,
        formatted_total: formatCurrency(category.total_amount || 0)
      }));
      
      res.json(categories);
    });
  } catch (error) {
    console.error('Erreur expense:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};