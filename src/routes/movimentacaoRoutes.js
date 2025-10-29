const express = require('express');
const router = express.Router();
const { create, createValidators, list, getById, cancel, cancelValidators, gerarRecibo } = require('../controllers/movimentacaoController');
const { authenticate } = require('../middlewares/auth');

// Aplicar middleware de autenticação em todas as rotas
router.use(authenticate);

// Criar movimentação
router.post('/', createValidators, create);

// Listar movimentações
router.get('/', list);

// Buscar movimentação por ID
router.get('/:id', getById);

// Cancelar movimentação
router.put('/:id/cancel', cancelValidators, cancel);

// Gerar recibo PDF
router.get('/:id/recibo', gerarRecibo);

module.exports = router;
