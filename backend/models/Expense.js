const db = require('../config/database');

// Modèle pour les dépenses
const Expense = {
  // Créer une nouvelle dépense
  create: (userId, amount, description, categoryId, date, callback) => {
    const query = 'INSERT INTO expenses (user_id, amount, description, category_id, date) VALUES (?, ?, ?, ?, ?)';
    const expenseDate = date || new Date().toISOString().split('T')[0];
    
    db.query(query, [userId, amount, description, categoryId, expenseDate], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Récupérer toutes les dépenses d'un utilisateur avec pagination et filtres
  findAll: (userId, filters, callback) => {
    const { page = 1, limit = 10, category_id, start_date, end_date } = filters;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT e.*, c.name as category_name, c.color as category_color 
      FROM expenses e 
      LEFT JOIN categories c ON e.category_id = c.id 
      WHERE e.user_id = ?
    `;
    let queryParams = [userId];
    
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
        return callback(err, null);
      }
      
      // Compter le total pour la pagination
      let countQuery = 'SELECT COUNT(*) as total FROM expenses WHERE user_id = ?';
      let countParams = [userId];
      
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
          return callback(err, null);
        }
        
        callback(null, {
          expenses: results,
          total: countResults[0].total,
          page: parseInt(page),
          totalPages: Math.ceil(countResults[0].total / limit)
        });
      });
    });
  },
  
  // Récupérer une dépense par ID
  findById: (id, userId, callback) => {
    const query = `
      SELECT e.*, c.name as category_name, c.color as category_color 
      FROM expenses e 
      LEFT JOIN categories c ON e.category_id = c.id 
      WHERE e.id = ? AND e.user_id = ?
    `;
    
    db.query(query, [id, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0] || null);
    });
  },
  
  // Mettre à jour une dépense
  update: (id, userId, updates, callback) => {
    const { amount, description, category_id, date } = updates;
    const query = 'UPDATE expenses SET amount = ?, description = ?, category_id = ?, date = ? WHERE id = ? AND user_id = ?';
    
    db.query(query, [amount, description, category_id, date, id, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Supprimer une dépense
  delete: (id, userId, callback) => {
    const query = 'DELETE FROM expenses WHERE id = ? AND user_id = ?';
    db.query(query, [id, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Récupérer le total des dépenses par période
  getTotalByPeriod: (userId, startDate, endDate, callback) => {
    let query = 'SELECT SUM(amount) as total FROM expenses WHERE user_id = ?';
    let params = [userId];
    
    if (startDate && endDate) {
      query += ' AND date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0].total || 0);
    });
  },
  
  // Récupérer les dépenses par catégorie
  getByCategory: (userId, startDate, endDate, callback) => {
    let query = `
      SELECT 
        c.id as category_id,
        c.name as category_name,
        c.color as category_color,
        COUNT(e.id) as transaction_count,
        SUM(e.amount) as total_amount
      FROM categories c
      LEFT JOIN expenses e ON c.id = e.category_id AND e.user_id = ?
    `;
    let params = [userId];
    
    if (startDate && endDate) {
      query += ' AND e.date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }
    
    query += `
      WHERE c.type = 'expense' AND (c.user_id = ? OR c.user_id IS NULL)
      GROUP BY c.id, c.name, c.color
      ORDER BY total_amount DESC
    `;
    params.push(userId);
    
    db.query(query, params, (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  }
};

module.exports = Expense;