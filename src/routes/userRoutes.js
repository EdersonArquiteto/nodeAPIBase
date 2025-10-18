const { Router } = require('express');
const { create, createValidators, list, getById, update, remove } = require('../controllers/userController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = Router();

// Todas as rotas precisam de autenticação
router.use(authenticate);

// Apenas ADMIN pode criar usuários
router.post('/', authorize(['ADMIN']), createValidators, create);
router.get('/', authorize(['ADMIN', 'OPERADOR']), list);
router.get('/:id', authorize(['ADMIN', 'OPERADOR']), getById);
router.put('/:id', authorize(['ADMIN']), update);
router.delete('/:id', authorize(['ADMIN']), remove);

module.exports = router;