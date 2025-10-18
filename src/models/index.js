const { sequelize } = require('../config/database');
const User = require('./User');
const Department = require('./Department');
const Supplier = require('./Supplier');
const Item = require('./Item');

// Relacionamentos
Department.hasMany(Item, { foreignKey: 'departamento_id', as: 'itens' });
Item.belongsTo(Department, { foreignKey: 'departamento_id', as: 'departamento' });

Supplier.hasMany(Item, { foreignKey: 'fornecedor_id', as: 'itens' });
Item.belongsTo(Supplier, { foreignKey: 'fornecedor_id', as: 'fornecedor' });

module.exports = {
  sequelize,
  User,
  Department,
  Supplier,
  Item,
};