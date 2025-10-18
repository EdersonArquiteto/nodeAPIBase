const { body, validationResult } = require('express-validator');
const { Department } = require('../models');

const createValidators = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('descricao').optional().isString().withMessage('Descrição deve ser texto'),
];

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { nome, descricao } = req.body;
    
    const department = await Department.create({ nome, descricao });
    res.status(201).json(department);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Departamento com este nome já existe' });
    }
    res.status(500).json({ message: 'Erro ao criar departamento', error: err.message });
  }
}

async function list(req, res) {
  try {
    const departments = await Department.findAll({
      order: [['nome', 'ASC']]
    });
    res.json(departments);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao listar departamentos', error: err.message });
  }
}

async function getById(req, res) {
  try {
    const department = await Department.findByPk(req.params.id);
    
    if (!department) {
      return res.status(404).json({ message: 'Departamento não encontrado' });
    }
    
    res.json(department);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao buscar departamento', error: err.message });
  }
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Departamento não encontrado' });
    }
    
    const { nome, descricao } = req.body;
    await department.update({ nome, descricao });
    
    res.json(department);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Departamento com este nome já existe' });
    }
    res.status(500).json({ message: 'Erro ao atualizar departamento', error: err.message });
  }
}

async function remove(req, res) {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Departamento não encontrado' });
    }
    
    await department.destroy();
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Erro ao remover departamento', error: err.message });
  }
}

module.exports = { create, createValidators, list, getById, update, remove };