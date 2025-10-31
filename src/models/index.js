const { sequelize } = require('../config/database');
const User = require('./User');
const Department = require('./Department');
const Supplier = require('./Supplier');
const Item = require('./Item');
const Movimentacao = require('./Movimentacao');
const MovimentacaoItem = require('./MovimentacaoItem');

// Relacionamentos existentes
Department.hasMany(Item, { foreignKey: 'departamento_id', as: 'itens' });
Item.belongsTo(Department, { foreignKey: 'departamento_id', as: 'departamento' });

Supplier.hasMany(Item, { foreignKey: 'fornecedor_id', as: 'itens' });
Item.belongsTo(Supplier, { foreignKey: 'fornecedor_id', as: 'fornecedor' });

// Relacionamentos para movimentação
User.hasMany(Movimentacao, { foreignKey: 'usuario_id', as: 'movimentacoes' });
Movimentacao.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

Department.hasMany(Movimentacao, { foreignKey: 'departamento_id', as: 'movimentacoes' });
Movimentacao.belongsTo(Department, { foreignKey: 'departamento_id', as: 'departamento' });

Supplier.hasMany(Movimentacao, { foreignKey: 'fornecedor_id', as: 'movimentacoes' });
Movimentacao.belongsTo(Supplier, { foreignKey: 'fornecedor_id', as: 'fornecedor' });

Movimentacao.hasMany(MovimentacaoItem, { foreignKey: 'movimentacao_id', as: 'itens' });
MovimentacaoItem.belongsTo(Movimentacao, { foreignKey: 'movimentacao_id', as: 'movimentacao' });

MovimentacaoItem.belongsTo(Item, { foreignKey: 'item_id', as: 'item' });
Item.hasMany(MovimentacaoItem, { foreignKey: 'item_id', as: 'movimentacoes' });

MovimentacaoItem.belongsTo(Department, { foreignKey: 'departamento_id', as: 'departamento' });
Department.hasMany(MovimentacaoItem, { foreignKey: 'departamento_id', as: 'movimentacao_itens' });

MovimentacaoItem.belongsTo(Supplier, { foreignKey: 'fornecedor_id', as: 'fornecedor' });
Supplier.hasMany(MovimentacaoItem, { foreignKey: 'fornecedor_id', as: 'movimentacao_itens' });

module.exports = {
  sequelize,
  User,
  Department,
  Supplier,
  Item,
  Movimentacao,
  MovimentacaoItem,
};