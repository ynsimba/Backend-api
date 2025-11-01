const express = require('express');
const router = express.Router();
const horaireController = require('../controller/horaireController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', horaireController.getAll);
router.get('/:id', horaireController.getById);
router.post('/', authorize('admin'), horaireController.create);
router.put('/:id', authorize('admin'), horaireController.update);
router.delete('/:id', authorize('admin'), horaireController.remove);

module.exports = router;

