const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class MovimentacaoItem extends Model {}

MovimentacaoItem.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    movimentacao_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: false,
      field: 'movimentacao_id',
      references: { model: 'movimentacoes', key: 'id' }
    },
    item_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: false,
      field: 'item_id',
      references: { model: 'items', key: 'id' }
    },
    quantidade: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      field: 'quantidade'
    },
    valor_unitario: { 
      type: DataTypes.DECIMAL(12, 2), 
      allowNull: true,
      field: 'valor_unitario'
    },
    valor_total: { 
      type: DataTypes.DECIMAL(12, 2), 
      allowNull: true,
      field: 'valor_total'
    },
    unidade: { 
      type: DataTypes.STRING(50), 
      allowNull: false,
      field: 'unidade'
    },
    tipo_item: { 
      type: DataTypes.STRING(100), 
      allowNull: false,
      field: 'tipo_item'
    },
    departamento_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: false,
      field: 'departamento_id',
      references: { model: 'departments', key: 'id' }
    },
    fornecedor_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: true,
      field: 'fornecedor_id',
      references: { model: 'suppliers', key: 'id' }
    },
    tamanho: { 
      type: DataTypes.STRING(50), 
      allowNull: true,
      field: 'tamanho'
    }
  },
  { 
    sequelize, 
    tableName: 'movimentacao_itens', 
    modelName: 'MovimentacaoItem',
    timestamps: false
  }
);

module.exports = MovimentacaoItem;
