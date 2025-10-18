const { Router } = require('express');
const { create, createValidators, list, getById, update, remove } = require('../controllers/departamentController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = Router();

// Todas as rotas precisam de autenticação
router.use(authenticate);

// Apenas ADMIN e OPERADOR podem gerenciar departamentos
router.post('/', authorize(['ADMIN', 'OPERADOR']), createValidators, create);
router.get('/', list);
router.get('/:id', getById);
router.put('/:id', authorize(['ADMIN', 'OPERADOR']), update);
router.delete('/:id', authorize(['ADMIN', 'OPERADOR']), remove);

module.exports = router;