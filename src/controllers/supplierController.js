const { body, validationResult } = require('express-validator');
const { Supplier } = require('../models');

const createValidators = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('email').optional().isEmail().withMessage('Email inválido'),
  body('telefone').optional().isString().withMessage('Telefone deve ser texto'),
  body('contato').optional().isString().withMessage('Contato deve ser texto'),
];

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { nome, email, telefone, contato } = req.body;
    
    const supplier = await Supplier.create({ nome, email, telefone, contato });
    res.status(201).json(supplier);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao criar fornecedor', error: err.message });
  }
}

async function list(req, res) {
  try {
    const suppliers = await Supplier.findAll({
      order: [['nome', 'ASC']]
    });
    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao listar fornecedores', error: err.message });
  }
}

async function getById(req, res) {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: 'Fornecedor não encontrado' });
    }
    
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao buscar fornecedor', error: err.message });
  }
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) {
      return res.status(404).json({ message: 'Fornecedor não encontrado' });
    }
    
    const { nome, email, telefone, contato } = req.body;
    await supplier.update({ nome, email, telefone, contato });
    
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao atualizar fornecedor', error: err.message });
  }
}

async function remove(req, res) {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) {
      return res.status(404).json({ message: 'Fornecedor não encontrado' });
    }
    
    await supplier.destroy();
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Erro ao remover fornecedor', error: err.message });
  }
}

module.exports = { create, createValidators, list, getById, update, remove };