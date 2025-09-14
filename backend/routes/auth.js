const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const validation = require('../middleware/validation');
const auth = require('../middleware/auth');

// Routes d'authentification
router.post('/register', validation.validateRegister, authController.register);
router.post('/login', validation.validateLogin, authController.login);
router.get('/profile', auth, authController.getProfile);
router.put('/profile', auth, authController.updateProfile);

module.exports = router;