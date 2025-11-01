const express = require('express');
const router = express.Router();
const commandeTableController = require('../controller/commandeTableController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', commandeTableController.getAll);
router.get('/:id', commandeTableController.getById);
router.put('/:id/fermer', authorize('admin', 'vendeur', 'caissier'), commandeTableController.fermer);
router.put('/:id/annuler', authorize('admin', 'vendeur', 'caissier'), commandeTableController.annuler);

module.exports = router;

