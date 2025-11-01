const express = require('express');
const router = express.Router();
const employeController = require('../controller/employeController');
const { authenticate, authorize } = require('../middleware/auth');

// Toutes les routes nécessitent l'authentification
router.use(authenticate);

// Seuls les admins peuvent gérer les employés
router.get('/', authorize('admin'), employeController.getAll);
router.get('/:id', authorize('admin'), employeController.getById);
router.post('/', authorize('admin'), employeController.create);
router.put('/:id', authorize('admin'), employeController.update);
router.delete('/:id', authorize('admin'), employeController.remove);

module.exports = router;

