const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Modèle pour les utilisateurs
const User = {
  // Créer un nouvel utilisateur
  create: (username, email, password, currency, theme, callback) => {
    const query = 'INSERT INTO users (username, email, password, currency, theme) VALUES (?, ?, ?, ?, ?)';
    
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        return callback(err, null);
      }
      
      db.query(query, [username, email, hashedPassword, currency || 'MGA', theme || 'light'], (err, results) => {
        if (err) {
          return callback(err, null);
        }
        callback(null, results);
      });
    });
  },
  
  // Trouver un utilisateur par email
  findByEmail: (email, callback) => {
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0] || null);
    });
  },
  
  // Trouver un utilisateur par ID
  findById: (id, callback) => {
    const query = 'SELECT id, username, email, currency, theme, created_at FROM users WHERE id = ?';
    db.query(query, [id], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0] || null);
    });
  },
  
  // Mettre à jour un utilisateur
  update: (id, updates, callback) => {
    const { username, email, currency, theme } = updates;
    let query = 'UPDATE users SET ';
    let queryParams = [];
    let updatesArray = [];
    
    if (username) {
      updatesArray.push('username = ?');
      queryParams.push(username);
    }
    
    if (email) {
      updatesArray.push('email = ?');
      queryParams.push(email);
    }
    
    if (currency) {
      updatesArray.push('currency = ?');
      queryParams.push(currency);
    }
    
    if (theme) {
      updatesArray.push('theme = ?');
      queryParams.push(theme);
    }
    
    if (updatesArray.length === 0) {
      return callback(new Error('Aucune donnée à mettre à jour'), null);
    }
    
    query += updatesArray.join(', ') + ' WHERE id = ?';
    queryParams.push(id);
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results);
    });
  },
  
  // Changer le mot de passe
  changePassword: (id, currentPassword, newPassword, callback) => {
    const getQuery = 'SELECT password FROM users WHERE id = ?';
    
    db.query(getQuery, [id], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      
      if (results.length === 0) {
        return callback(new Error('Utilisateur non trouvé'), null);
      }
      
      const user = results[0];
      
      // Vérifier le mot de passe actuel
      bcrypt.compare(currentPassword, user.password, (err, isMatch) => {
        if (err) {
          return callback(err, null);
        }
        
        if (!isMatch) {
          return callback(new Error('Mot de passe actuel incorrect'), null);
        }
        
        // Hasher le nouveau mot de passe
        bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
          if (err) {
            return callback(err, null);
          }
          
          // Mettre à jour le mot de passe
          const updateQuery = 'UPDATE users SET password = ? WHERE id = ?';
          db.query(updateQuery, [hashedPassword, id], (err, results) => {
            if (err) {
              return callback(err, null);
            }
            callback(null, results);
          });
        });
      });
    });
  },
  
  // Supprimer un utilisateur
  delete: (id, password, callback) => {
    const getQuery = 'SELECT password FROM users WHERE id = ?';
    
    db.query(getQuery, [id], (err, results) => {
      if (err) {
        return callback(err, null);
      }
      
      if (results.length === 0) {
        return callback(new Error('Utilisateur non trouvé'), null);
      }
      
      const user = results[0];
      
      // Vérifier le mot de passe
      bcrypt.compare(password, user.password, (err, isMatch) => {
        if (err) {
          return callback(err, null);
        }
        
        if (!isMatch) {
          return callback(new Error('Mot de passe incorrect'), null);
        }
        
        // Supprimer l'utilisateur
        const deleteQuery = 'DELETE FROM users WHERE id = ?';
        db.query(deleteQuery, [id], (err, results) => {
          if (err) {
            return callback(err, null);
          }
          callback(null, results);
        });
      });
    });
  },
  
  // Vérifier si un email existe déjà
  emailExists: (email, excludeId = null, callback) => {
    let query = 'SELECT COUNT(*) as count FROM users WHERE email = ?';
    let params = [email];
    
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0].count > 0);
    });
  },
  
  // Vérifier si un nom d'utilisateur existe déjà
  usernameExists: (username, excludeId = null, callback) => {
    let query = 'SELECT COUNT(*) as count FROM users WHERE username = ?';
    let params = [username];
    
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, results[0].count > 0);
    });
  }
};

module.exports = User;