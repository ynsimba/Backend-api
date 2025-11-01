const express = require('express');
const router = express.Router();
const produitController = require('../controller/produitController');
const { authenticate, authorize } = require('../middleware/auth');

// Toutes les routes nécessitent l'authentification
router.use(authenticate);

// Consultation pour tous les rôles
router.get('/', produitController.getAll);
router.get('/:id', produitController.getById);

// Modification nécessite admin ou vendeur
router.post('/', authorize('admin', 'vendeur'), produitController.create);
router.put('/:id', authorize('admin', 'vendeur'), produitController.update);
router.delete('/:id', authorize('admin'), produitController.remove);

module.exports = router;

