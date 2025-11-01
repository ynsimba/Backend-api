const express = require('express');
const router = express.Router();
const recetteController = require('../controller/recetteController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', recetteController.getAll);
router.get('/:id', recetteController.getById);
router.post('/', authorize('admin', 'caissier'), recetteController.create);
router.put('/:id', authorize('admin', 'caissier'), recetteController.update);
router.delete('/:id', authorize('admin'), recetteController.remove);

module.exports = router;

