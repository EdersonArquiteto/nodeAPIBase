const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { ROLES } = require('../utils/roles');

const createValidators = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('email').isEmail().withMessage('Email inválido'),
  body('senha').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  body('perfil').isIn(Object.values(ROLES)).withMessage('Perfil inválido'),
];

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { nome, email, senha, perfil } = req.body;
    
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ message: 'Email já cadastrado' });
    }
    
    const user = await User.create({ nome, email, senha, perfil });
    
    res.status(201).json({
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
      ativo: user.ativo
    });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao criar usuário', error: err.message });
  }
}

async function list(req, res) {
  try {
    const users = await User.findAll({
      attributes: ['id', 'nome', 'email', 'perfil', 'ativo', 'dataCadastro'],
      order: [['nome', 'ASC']]
    });
    
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao listar usuários', error: err.message });
  }
}

async function getById(req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'nome', 'email', 'perfil', 'ativo', 'dataCadastro']
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Erro ao buscar usuário', error: err.message });
  }
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }
    
    const { nome, email, perfil, ativo } = req.body;
    
    await user.update({ nome, email, perfil, ativo });
    
    res.json({
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
      ativo: user.ativo
    });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao atualizar usuário', error: err.message });
  }
}

async function remove(req, res) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }
    
    await user.destroy();
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Erro ao remover usuário', error: err.message });
  }
}

module.exports = { create, createValidators, list, getById, update, remove };