    const db = require('../config/database');

    // Récupérer toutes les catégories d'un utilisateur
    exports.getCategories = (req, res) => {
    try {
        const userId = req.userId;
        const { type } = req.query;
        
        let query = `
        SELECT * FROM categories 
        WHERE user_id IS NULL OR user_id = ?
        `;
        let queryParams = [userId];
        
        if (type) {
        query += ' AND type = ?';
        queryParams.push(type);
        }
        
        query += ' ORDER BY name ASC';
        
        db.query(query, queryParams, (err, results) => {
        if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur lors de la récupération des catégories' });
        }
        
        res.json(results);
        });
    } catch (error) {
        console.error('Erreur category:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };

    // Créer une nouvelle catégorie
    exports.createCategory = (req, res) => {
    try {
        const userId = req.userId;
        const { name, type, color } = req.body;
        
        // Validation des champs
        if (!name || !type) {
        return res.status(400).json({ error: 'Le nom et le type sont obligatoires' });
        }
        
        // Vérifier si la catégorie existe déjà pour cet utilisateur
        const checkQuery = 'SELECT * FROM categories WHERE user_id = ? AND name = ? AND type = ?';
        db.query(checkQuery, [userId, name, type], (err, results) => {
        if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length > 0) {
            return res.status(400).json({ error: 'Cette catégorie existe déjà' });
        }
        
        // Insérer la nouvelle catégorie
        const insertQuery = 'INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)';
        db.query(insertQuery, [userId, name, type, color || '#4361ee'], (err, results) => {
            if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur lors de la création de la catégorie' });
            }
            
            // Récupérer la catégorie créée
            const selectQuery = 'SELECT * FROM categories WHERE id = ?';
            db.query(selectQuery, [results.insertId], (err, categoryResults) => {
            if (err) {
                console.error('Erreur DB:', err);
                return res.status(500).json({ error: 'Erreur lors de la récupération de la catégorie' });
            }
            
            res.status(201).json({
                message: 'Catégorie créée avec succès',
                category: categoryResults[0]
            });
            });
        });
        });
    } catch (error) {
        console.error('Erreur category:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };

    // Mettre à jour une catégorie
    exports.updateCategory = (req, res) => {
    try {
        const userId = req.userId;
        const categoryId = req.params.id;
        const { name, color } = req.body;
        
        // Vérifier que la catégorie appartient à l'utilisateur
        const checkQuery = 'SELECT * FROM categories WHERE id = ? AND (user_id = ? OR user_id IS NULL)';
        db.query(checkQuery, [categoryId, userId], (err, results) => {
        if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Catégorie non trouvée' });
        }
        
        // Les catégories par défaut (user_id IS NULL) ne peuvent pas être modifiées
        if (results[0].user_id === null) {
            return res.status(403).json({ error: 'Impossible de modifier une catégorie par défaut' });
        }
        
        // Mettre à jour la catégorie
        const updateQuery = 'UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?';
        db.query(updateQuery, [name, color, categoryId, userId], (err, results) => {
            if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur lors de la mise à jour de la catégorie' });
            }
            
            if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Catégorie non trouvée' });
            }
            
            res.json({ message: 'Catégorie mise à jour avec succès' });
        });
        });
    } catch (error) {
        console.error('Erreur category:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };

    // Supprimer une catégorie
    exports.deleteCategory = (req, res) => {
    try {
        const userId = req.userId;
        const categoryId = req.params.id;
        
        // Vérifier que la catégorie appartient à l'utilisateur
        const checkQuery = 'SELECT * FROM categories WHERE id = ? AND (user_id = ? OR user_id IS NULL)';
        db.query(checkQuery, [categoryId, userId], (err, results) => {
        if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Catégorie non trouvée' });
        }
        
        // Les catégories par défaut (user_id IS NULL) ne peuvent pas être supprimées
        if (results[0].user_id === null) {
            return res.status(403).json({ error: 'Impossible de supprimer une catégorie par défaut' });
        }
        
        // Vérifier si la catégorie est utilisée dans des dépenses ou revenus
        const checkUsageQuery = `
            (SELECT COUNT(*) as count FROM expenses WHERE category_id = ?)
            UNION ALL
            (SELECT COUNT(*) as count FROM incomes WHERE category_id = ?)
        `;
        
        db.query(checkUsageQuery, [categoryId, categoryId], (err, usageResults) => {
            if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
            }
            
            const expenseCount = usageResults[0].count;
            const incomeCount = usageResults[1].count;
            
            if (expenseCount > 0 || incomeCount > 0) {
            return res.status(400).json({ 
                error: 'Impossible de supprimer cette catégorie car elle est utilisée dans des transactions' 
            });
            }
            
            // Supprimer la catégorie
            const deleteQuery = 'DELETE FROM categories WHERE id = ? AND user_id = ?';
            db.query(deleteQuery, [categoryId, userId], (err, results) => {
            if (err) {
                console.error('Erreur DB:', err);
                return res.status(500).json({ error: 'Erreur lors de la suppression de la catégorie' });
            }
            
            if (results.affectedRows === 0) {
                return res.status(404).json({ error: 'Catégorie non trouvée' });
            }
            
            res.json({ message: 'Catégorie supprimée avec succès' });
            });
        });
        });
    } catch (error) {
        console.error('Erreur category:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };