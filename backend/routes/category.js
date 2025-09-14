const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/CategoryController');
const validation = require('../middleware/validation');
const auth = require('../middleware/auth');

// Routes pour les catégories
router.get('/', auth, categoryController.getCategories);
router.post('/', auth, validation.validateCategory, categoryController.createCategory);
router.put('/:id', auth, categoryController.updateCategory);
router.delete('/:id', auth, categoryController.deleteCategory);

module.exports = router;