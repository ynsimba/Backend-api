const express = require('express');
const router = express.Router();
const depenseController = require('../controller/depenseController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', depenseController.getAll);
router.get('/:id', depenseController.getById);
router.post('/', authorize('admin', 'caissier'), depenseController.create);
router.put('/:id', authorize('admin', 'caissier'), depenseController.update);
router.delete('/:id', authorize('admin'), depenseController.remove);

module.exports = router;

