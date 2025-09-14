const db = require('../config/database');
const { formatCurrency } = require('../utils/helpers');

// Créer un revenu
exports.createIncome = (req, res) => {
  try {
    const { amount, description, category_id, date } = req.body;
    const user_id = req.userId;
    
    // Validation des champs
    if (!amount || !category_id) {
      return res.status(400).json({ error: 'Le montant et la catégorie sont obligatoires' });
    }
    
    const insertQuery = `
      INSERT INTO incomes (user_id, amount, description, category_id, date) 
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const incomeDate = date || new Date().toISOString().split('T')[0];
    
    db.query(insertQuery, [user_id, amount, description, category_id, incomeDate], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la création du revenu' });
      }
      
      // Récupérer le revenu créé avec les détails de la catégorie
      const selectQuery = `
        SELECT i.*, c.name as category_name, c.color as category_color 
        FROM incomes i 
        LEFT JOIN categories c ON i.category_id = c.id 
        WHERE i.id = ?
      `;
      
      db.query(selectQuery, [results.insertId], (err, incomeResults) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la récupération du revenu' });
        }
        
        const income = incomeResults[0];
        income.formatted_amount = formatCurrency(income.amount);
        
        res.status(201).json({
          message: 'Revenu créé avec succès',
          income
        });
      });
    });
  } catch (error) {
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les revenus d'un utilisateur
exports.getIncomes = (req, res) => {
  try {
    const user_id = req.userId;
    const { page = 1, limit = 10, category_id, start_date, end_date } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT i.*, c.name as category_name, c.color as category_color 
      FROM incomes i 
      LEFT JOIN categories c ON i.category_id = c.id 
      WHERE i.user_id = ?
    `;
    let queryParams = [user_id];
    
    // Filtres optionnels
    if (category_id) {
      query += ' AND i.category_id = ?';
      queryParams.push(category_id);
    }
    
    if (start_date) {
      query += ' AND i.date >= ?';
      queryParams.push(start_date);
    }
    
    if (end_date) {
      query += ' AND i.date <= ?';
      queryParams.push(end_date);
    }
    
    query += ' ORDER BY i.date DESC, i.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), offset);
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des revenus' });
      }
      
      // Formater les montants
      const incomes = results.map(income => ({
        ...income,
        formatted_amount: formatCurrency(income.amount)
      }));
      
      // Compter le total pour la pagination
      let countQuery = 'SELECT COUNT(*) as total FROM incomes WHERE user_id = ?';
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
          return res.status(500).json({ error: 'Erreur lors du comptage des revenus' });
        }
        
        res.json({
          incomes,
          total: countResults[0].total,
          page: parseInt(page),
          totalPages: Math.ceil(countResults[0].total / limit)
        });
      });
    });
  } catch (error) {
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer un revenu spécifique
exports.getIncome = (req, res) => {
  try {
    const user_id = req.userId;
    const income_id = req.params.id;
    
    const query = `
      SELECT i.*, c.name as category_name, c.color as category_color 
      FROM incomes i 
      LEFT JOIN categories c ON i.category_id = c.id 
      WHERE i.id = ? AND i.user_id = ?
    `;
    
    db.query(query, [income_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération du revenu' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Revenu non trouvé' });
      }
      
      const income = results[0];
      income.formatted_amount = formatCurrency(income.amount);
      
      res.json(income);
    });
  } catch (error) {
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour un revenu
exports.updateIncome = (req, res) => {
  try {
    const user_id = req.userId;
    const income_id = req.params.id;
    const { amount, description, category_id, date } = req.body;
    
    const query = `
      UPDATE incomes 
      SET amount = ?, description = ?, category_id = ?, date = ?
      WHERE id = ? AND user_id = ?
    `;
    
    db.query(query, [amount, description, category_id, date, income_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour du revenu' });
      }
      
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Revenu non trouvé' });
      }
      
      // Récupérer le revenu mis à jour
      const selectQuery = `
        SELECT i.*, c.name as category_name, c.color as category_color 
        FROM incomes i 
        LEFT JOIN categories c ON i.category_id = c.id 
        WHERE i.id = ?
      `;
      
      db.query(selectQuery, [income_id], (err, incomeResults) => {
        if (err) {
          console.error('Erreur DB:', err);
          return res.status(500).json({ error: 'Erreur lors de la récupération du revenu' });
        }
        
        const income = incomeResults[0];
        income.formatted_amount = formatCurrency(income.amount);
        
        res.json({
          message: 'Revenu mis à jour avec succès',
          income
        });
      });
    });
  } catch (error) {
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer un revenu
exports.deleteIncome = (req, res) => {
  try {
    const user_id = req.userId;
    const income_id = req.params.id;
    
    const query = 'DELETE FROM incomes WHERE id = ? AND user_id = ?';
    
    db.query(query, [income_id, user_id], (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression du revenu' });
      }
      
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Revenu non trouvé' });
      }
      
      res.json({ message: 'Revenu supprimé avec succès' });
    });
  } catch (error) {
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer le total des revenus par période
exports.getIncomesSummary = (req, res) => {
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
      FROM incomes 
      WHERE user_id = ? ${dateCondition}
    `;
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération du résumé des revenus' });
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
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Récupérer les revenus par catégorie
exports.getIncomesByCategory = (req, res) => {
  try {
    const user_id = req.userId;
    const { start_date, end_date } = req.query;
    
    let dateCondition = '';
    let queryParams = [user_id];
    
    if (start_date && end_date) {
      dateCondition = 'AND i.date BETWEEN ? AND ?';
      queryParams.push(start_date, end_date);
    } else {
      // Par défaut, le mois en cours
      const currentDate = new Date();
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        .toISOString().split('T')[0];
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        .toISOString().split('T')[0];
      
      dateCondition = 'AND i.date BETWEEN ? AND ?';
      queryParams.push(firstDay, lastDay);
    }
    
    const query = `
      SELECT 
        c.id as category_id,
        c.name as category_name,
        c.color as category_color,
        COUNT(i.id) as transaction_count,
        SUM(i.amount) as total_amount
      FROM categories c
      LEFT JOIN incomes i ON c.id = i.category_id AND i.user_id = ? ${dateCondition}
      WHERE c.type = 'income' AND (c.user_id = ? OR c.user_id IS NULL)
      GROUP BY c.id, c.name, c.color
      ORDER BY total_amount DESC
    `;
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Erreur DB:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des revenus par catégorie' });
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
    console.error('Erreur income:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};