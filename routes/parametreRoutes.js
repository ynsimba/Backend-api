const express = require('express');
const router = express.Router();
const parametreController = require('../controller/parametreController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', parametreController.getAll);
router.get('/:cle', parametreController.getByKey);
router.post('/', authorize('admin'), parametreController.create);
router.put('/:cle', authorize('admin'), parametreController.update);
router.delete('/:cle', authorize('admin'), parametreController.remove);

module.exports = router;

