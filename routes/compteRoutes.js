const express = require('express');
const router = express.Router();
const compteController = require('../controller/compteController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('admin', 'caissier'), compteController.getAll);
router.get('/solde', authorize('admin', 'caissier'), compteController.getSolde);
router.get('/:id', authorize('admin', 'caissier'), compteController.getById);

module.exports = router;

