const jwt = require('jsonwebtoken');

// Middleware pour vérifier le token JWT
const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization');
    
    if (!token) {
      return res.status(401).json({ error: 'Token d\'accès manquant, accès refusé' });
    }
    
    // Vérifier le format du token (doit être "Bearer <token>")
    if (!token.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Format de token invalide' });
    }
    
    const actualToken = token.slice(7); // Enlever "Bearer " du début
    
    try {
      const decoded = jwt.verify(actualToken, process.env.JWT_SECRET || 'votre_secret_jwt');
      req.userId = decoded.userId;
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Token invalide' });
    }
  } catch (error) {
    console.error('Erreur auth middleware:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

module.exports = auth;