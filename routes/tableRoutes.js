const express = require('express');
const router = express.Router();
const tableController = require('../controller/tableController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', tableController.getAll);
router.get('/:id', tableController.getById);
router.post('/', authorize('admin', 'vendeur'), tableController.create);
router.put('/:id', authorize('admin', 'vendeur'), tableController.update);
router.delete('/:id', authorize('admin'), tableController.remove);

module.exports = router;

