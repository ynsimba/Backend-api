const express = require('express');
const router = express.Router();
const permissionController = require('../controller/permissionController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Seuls les admins peuvent gérer les permissions
router.get('/', authorize('admin'), permissionController.getAll);
router.get('/:id', authorize('admin'), permissionController.getById);
router.post('/', authorize('admin'), permissionController.create);
router.put('/:id', authorize('admin'), permissionController.update);
router.delete('/:id', authorize('admin'), permissionController.remove);

module.exports = router;

