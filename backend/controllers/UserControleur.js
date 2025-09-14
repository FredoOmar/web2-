const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Récupérer le profil utilisateur
exports.getProfile = (req, res) => {
  try {
    const userId = req.userId;
    
    const query = 'SELECT id, username, email, currency, theme, created_at FROM users WHERE id = ?';
    db.query(query, [userId], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }
      
      res.json(results[0]);
    });
  } catch (error) {
    console.error('Erreur user:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour le profil utilisateur
exports.updateProfile = (req, res) => {
  try {
    const userId = req.userId;
    const { username, email, currency, theme } = req.body;
    
    let query = 'UPDATE users SET ';
    let queryParams = [];
    let updates = [];
    
    if (username) {
      updates.push('username = ?');
      queryParams.push(username);
    }
    
    if (email) {
      updates.push('email = ?');
      queryParams.push(email);
    }
    
    if (currency) {
      updates.push('currency = ?');
      queryParams.push(currency);
    }
    
    if (theme) {
      updates.push('theme = ?');
      queryParams.push(theme);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'Aucune donnée à mettre à jour' });
    }
    
    query += updates.join(', ') + ' WHERE id = ?';
    queryParams.push(userId);
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour du profil' });
      }
      
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }
      
      // Récupérer le profil mis à jour
      const selectQuery = 'SELECT id, username, email, currency, theme, created_at FROM users WHERE id = ?';
      db.query(selectQuery, [userId], (err, userResults) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la récupération du profil' });
        }
        
        res.json({
          message: 'Profil mis à jour avec succès',
          user: userResults[0]
        });
      });
    });
  } catch (error) {
    console.error('Erreur user:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Changer le mot de passe
exports.changePassword = (req, res) => {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = req.body;
    
    // Validation des champs
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Le mot de passe actuel et le nouveau mot de passe sont obligatoires' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères' });
    }
    
    // Récupérer l'utilisateur et vérifier le mot de passe actuel
    const query = 'SELECT password FROM users WHERE id = ?';
    db.query(query, [userId], async (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }
      
      const user = results[0];
      
      // Vérifier le mot de passe actuel
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
      }
      
      // Hasher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      // Mettre à jour le mot de passe
      const updateQuery = 'UPDATE users SET password = ? WHERE id = ?';
      db.query(updateQuery, [hashedPassword, userId], (err, results) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la mise à jour du mot de passe' });
        }
        
        if (results.affectedRows === 0) {
          return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }
        
        res.json({ message: 'Mot de passe mis à jour avec succès' });
      });
    });
  } catch (error) {
    console.error('Erreur user:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer le compte utilisateur
exports.deleteAccount = (req, res) => {
  try {
    const userId = req.userId;
    const { password } = req.body;
    
    // Validation des champs
    if (!password) {
      return res.status(400).json({ error: 'Le mot de passe est obligatoire pour supprimer le compte' });
    }
    
    // Récupérer l'utilisateur et vérifier le mot de passe
    const query = 'SELECT password FROM users WHERE id = ?';
    db.query(query, [userId], async (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }
      
      const user = results[0];
      
      // Vérifier le mot de passe
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Mot de passe incorrect' });
      }
      
      // Supprimer l'utilisateur (les contraintes de clé étrangère supprimeront les données associées)
      const deleteQuery = 'DELETE FROM users WHERE id = ?';
      db.query(deleteQuery, [userId], (err, results) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la suppression du compte' });
        }
        
        if (results.affectedRows === 0) {
          return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }
        
        res.json({ message: 'Compte supprimé avec succès' });
      });
    });
  } catch (error) {
    console.error('Erreur user:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les statistiques utilisateur
exports.getUserStats = (req, res) => {
  try {
    const userId = req.userId;
    
    const query = `
      SELECT 
        (SELECT COUNT(*) FROM expenses WHERE user_id = ?) as total_expenses,
        (SELECT COUNT(*) FROM incomes WHERE user_id = ?) as total_incomes,
        (SELECT COUNT(*) FROM categories WHERE user_id = ?) as total_custom_categories,
        (SELECT created_at FROM users WHERE id = ?) as join_date
    `;
    
    db.query(query, [userId, userId, userId, userId], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
      }
      
      res.json(results[0]);
    });
  } catch (error) {
    console.error('Erreur user:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};