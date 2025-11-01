const express = require('express');
const router = express.Router();
const venteController = require('../controller/venteController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', venteController.getAll);
router.get('/:id', venteController.getById);
router.post('/', authorize('admin', 'vendeur', 'caissier'), venteController.create);
router.put('/:id', authorize('admin', 'vendeur', 'caissier'), venteController.update);
router.delete('/:id', authorize('admin', 'caissier'), venteController.remove);

module.exports = router;

