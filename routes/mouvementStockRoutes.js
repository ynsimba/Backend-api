const express = require('express');
const router = express.Router();
const mouvementStockController = require('../controller/mouvementStockController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', mouvementStockController.getAll);
router.get('/:id', mouvementStockController.getById);
router.post('/', authorize('admin', 'cuisinier'), mouvementStockController.create);
router.delete('/:id', authorize('admin'), mouvementStockController.remove);

module.exports = router;

