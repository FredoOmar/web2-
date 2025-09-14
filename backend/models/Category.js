const db = require('../config/database');

// Modèle pour les catégories
const Category = {
  // Créer une nouvelle catégorie
  create: (userId, name, type, color, callback) => {
    const query = 'INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)';
    db.query(query, [userId, name, type, color || '#4361ee'], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Récupérer toutes les catégories d'un utilisateur
  findAll: (userId, type, callback) => {
    let query = 'SELECT * FROM categories WHERE user_id IS NULL OR user_id = ?';
    let params = [userId];
    
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY name ASC';
    
    db.query(query, params, (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Récupérer une catégorie par ID
  findById: (id, userId, callback) => {
    const query = 'SELECT * FROM categories WHERE id = ? AND (user_id = ? OR user_id IS NULL)';
    db.query(query, [id, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0] || null);
    });
  },
  
  // Mettre à jour une catégorie
  update: (id, userId, updates, callback) => {
    const { name, color } = updates;
    const query = 'UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?';
    db.query(query, [name, color, id, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Supprimer une catégorie
  delete: (id, userId, callback) => {
    const query = 'DELETE FROM categories WHERE id = ? AND user_id = ?';
    db.query(query, [id, userId], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Vérifier si une catégorie est utilisée
  isUsed: (id, callback) => {
    const query = `
      (SELECT COUNT(*) as count FROM expenses WHERE category_id = ?)
      UNION ALL
      (SELECT COUNT(*) as count FROM incomes WHERE category_id = ?)
    `;
    
    db.query(query, [id, id], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      
      const expenseCount = results[0].count;
      const incomeCount = results[1].count;
      const total = expenseCount + incomeCount;
      
      callback(null, total > 0);
    });
  }
};

module.exports = Category;