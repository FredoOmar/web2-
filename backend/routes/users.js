const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// Routes pour la gestion du profil utilisateur
router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);
router.put('/password', auth, userController.changePassword);
router.delete('/account', auth, userController.deleteAccount);
router.get('/stats', auth, userController.getUserStats);

module.exports = router;