const express = require('express');
const router = express.Router();
const auditLogController = require('../controller/auditLogController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Seuls les admins peuvent consulter les logs d'audit
router.get('/', authorize('admin'), auditLogController.getAll);
router.get('/:id', authorize('admin'), auditLogController.getById);

module.exports = router;

