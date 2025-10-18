const { body, validationResult } = require('express-validator');
const { Item, Department, Supplier } = require('../models');

const createValidators = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('tipo_item').notEmpty().withMessage('Tipo do item é obrigatório'),
  body('unidade_medida').notEmpty().withMessage('Unidade de medida é obrigatória'),
  body('quantidade_atual').isInt({ min: 0 }).withMessage('Quantidade deve ser um número positivo'),
  body('departamento_id').optional().isInt({ min: 1 }).withMessage('ID do departamento inválido'),
  body('fornecedor_id').optional().isInt({ min: 1 }).withMessage('ID do fornecedor inválido'),
];

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { nome, departamento_id, fornecedor_id, tipo_item, unidade_medida, quantidade_atual } = req.body;
    
    // Verificar se departamento existe (se fornecido)
    if (departamento_id) {
      const departamento = await Department.findByPk(departamento_id);
      if (!departamento) {
        return res.status(400).json({ message: `Departamento com ID ${departamento_id} não encontrado` });
      }
    }
    
    // Verificar se fornecedor existe (se fornecido)
    if (fornecedor_id) {
      const fornecedor = await Supplier.findByPk(fornecedor_id);
      if (!fornecedor) {
        return res.status(400).json({ message: `Fornecedor com ID ${fornecedor_id} não encontrado` });
      }
    }
    
    const item = await Item.create(req.body);
    
    // Buscar o item criado com as associações
    const itemWithAssociations = await Item.findByPk(item.id, {
      include: [
        { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
        { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] },
      ],
    });
    
    res.status(201).json(itemWithAssociations);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

async function list(req, res) {
  try {
    const items = await Item.findAll({
      include: [
        { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
        { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] },
      ],
      order: [['nome', 'ASC']],
    });
    
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function getById(req, res) {
  try {
    const item = await Item.findByPk(req.params.id, {
      include: [
        { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
        { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] },
      ],
    });
    
    if (!item) {
      return res.status(404).json({ message: 'Item não encontrado' });
    }
    
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item não encontrado' });
    }
    
    await item.update(req.body);
    
    // Buscar o item atualizado com as associações
    const updatedItem = await Item.findByPk(req.params.id, {
      include: [
        { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
        { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] },
      ],
    });
    
    res.json(updatedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

async function remove(req, res) {
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item não encontrado' });
    }
    
    await item.destroy();
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

module.exports = { create, createValidators, list, getById, update, remove };