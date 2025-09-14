// Middleware de validation pour les données d'entrée

// Valider les données d'inscription
const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
  }
  
  if (username.length < 3) {
    return res.status(400).json({ error: 'Le nom d\'utilisateur doit contenir au moins 3 caractères' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Format d\'email invalide' });
  }
  
  next();
};

// Valider les données de connexion
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe sont obligatoires' });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Format d\'email invalide' });
  }
  
  next();
};

// Valider les données de transaction
const validateTransaction = (req, res, next) => {
  const { amount, category_id, date } = req.body;
  
  if (!amount || !category_id) {
    return res.status(400).json({ error: 'Le montant et la catégorie sont obligatoires' });
  }
  
  if (isNaN(amount) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Le montant doit être un nombre positif' });
  }
  
  if (date) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({ error: 'Format de date invalide. Utilisez YYYY-MM-DD' });
    }
  }
  
  next();
};

// Valider les données de catégorie
const validateCategory = (req, res, next) => {
  const { name, type } = req.body;
  
  if (!name || !type) {
    return res.status(400).json({ error: 'Le nom et le type sont obligatoires' });
  }
  
  if (type !== 'income' && type !== 'expense') {
    return res.status(400).json({ error: 'Le type doit être "income" ou "expense"' });
  }
  
  if (name.length < 2) {
    return res.status(400).json({ error: 'Le nom de la catégorie doit contenir au moins 2 caractères' });
  }
  
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateTransaction,
  validateCategory
};