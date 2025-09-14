    const db = require('../config/database');
    const bcrypt = require('bcryptjs');
    const jwt = require('jsonwebtoken');

    // Inscription utilisateur
    exports.register = async (req, res) => {
    try {
        const { username, email, password, currency } = req.body;
        
        // Validation des champs
        if (!username || !email || !password) {
        return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
        }
        
        // Vérifier si l'utilisateur existe déjà
        const checkUserQuery = 'SELECT * FROM users WHERE email = ? OR username = ?';
        db.query(checkUserQuery, [email, username], async (err, results) => {
        if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length > 0) {
            return res.status(400).json({ error: 'Utilisateur déjà existant' });
        }
        
        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insérer l'utilisateur
        const insertUserQuery = 'INSERT INTO users (username, email, password, currency, theme) VALUES (?, ?, ?, ?, ?)';
        db.query(insertUserQuery, [username, email, hashedPassword, currency || 'MGA', 'light'], (err, results) => {
            if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur lors de la création du compte' });
            }
            
            // Générer un token JWT
            const token = jwt.sign(
            { userId: results.insertId }, 
            process.env.JWT_SECRET || 'votre_secret_jwt', 
            { expiresIn: '24h' }
            );
            
            res.status(201).json({
            message: 'Utilisateur créé avec succès',
            token,
            userId: results.insertId,
            username,
            email,
            currency: currency || 'MGA',
            theme: 'light'
            });
        });
        });
    } catch (error) {
        console.error('Erreur auth:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };

    // Connexion utilisateur
    exports.login = (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Validation des champs
        if (!email || !password) {
        return res.status(400).json({ error: 'Email et mot de passe sont obligatoires' });
        }
        
        // Trouver l'utilisateur
        const findUserQuery = 'SELECT * FROM users WHERE email = ?';
        db.query(findUserQuery, [email], async (err, results) => {
        if (err) {
            console.error('Erreur DB:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }
        
        const user = results[0];
        
        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }
        
        // Générer un token JWT
        const token = jwt.sign(
            { userId: user.id }, 
            process.env.JWT_SECRET || 'votre_secret_jwt', 
            { expiresIn: '24h' }
        );
        
        res.json({
            message: 'Connexion réussie',
            token,
            userId: user.id,
            username: user.username,
            email: user.email,
            currency: user.currency,
            theme: user.theme
        });
        });
    } catch (error) {
        console.error('Erreur auth:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };

    // Récupérer le profil utilisateur
    exports.getProfile = (req, res) => {
    try {
        const userId = req.userId;
        
        const query = 'SELECT id, username, email, currency, theme FROM users WHERE id = ?';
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
        console.error('Erreur auth:', error);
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
        
        res.json({ message: 'Profil mis à jour avec succès' });
        });
    } catch (error) {
        console.error('Erreur auth:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
    };