const { Router } = require('express');

const router = Router();

// Importar todas as rotas
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const departmentRoutes = require('./departmentRoutes');
const supplierRoutes = require('./supplierRoutes');
const itemRoutes = require('./itemRoutes');
const movimentacaoRoutes = require('./movimentacaoRoutes');

// Configurar rotas
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/departments', departmentRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/items', itemRoutes);
router.use('/movimentacoes', movimentacaoRoutes);

module.exports = router;