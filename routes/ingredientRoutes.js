const express = require('express');
const router = express.Router();
const ingredientController = require('../controller/ingredientController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', ingredientController.getAll);
router.get('/:id', ingredientController.getById);
router.post('/', authorize('admin', 'cuisinier'), ingredientController.create);
router.put('/:id', authorize('admin', 'cuisinier'), ingredientController.update);
router.delete('/:id', authorize('admin'), ingredientController.remove);

module.exports = router;

