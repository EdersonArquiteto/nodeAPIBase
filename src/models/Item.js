const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

const TIPO_ITEM = {
  PRODUTO: 'PRODUTO',
  MATERIAL_TERAPEUTICO: 'MATERIAL TERAPEUTICO',
  EQUIPAMENTO: 'EQUIPAMENTO',
  FERRAMENTA: 'FERRAMENTA',
  PAPELARIA: 'PAPELARIA',
  INSUMOS: 'INSUMOS',
  MATERIAL_LIMPEZA: 'MATERIAL DE LIMPEZA',
  UNIFORMES: 'UNIFORMES',
  OUTROS: 'OUTROS'
};

class Item extends Model {}

Item.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    nome: { type: DataTypes.STRING(200), allowNull: false },
    departamento_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: true,
      field: 'departamento_id',
      references: { model: 'departments', key: 'id' }
    },
    fornecedor_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: true,
      field: 'fornecedor_id',
      references: { model: 'suppliers', key: 'id' }
    },
    valor_unitario: { 
      type: DataTypes.DECIMAL(12, 2), 
      allowNull: true,
      field: 'valor_unitario'
    },
    validade: { type: DataTypes.DATEONLY, allowNull: true },
    restricoes: { type: DataTypes.STRING(255), allowNull: true },
    tipo_item: { 
      type: DataTypes.ENUM(Object.values(TIPO_ITEM)), 
      allowNull: false,
      defaultValue: TIPO_ITEM.OUTROS,
      field: 'tipo_item'
    },
    quantidade_atual: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      defaultValue: 0,
      field: 'quantidade_atual'
    },
    unidade_medida: { 
      type: DataTypes.STRING(50), 
      allowNull: true,
      field: 'unidade_medida'
    },
    prazo_validade: { 
      type: DataTypes.DATEONLY, 
      allowNull: true,
      field: 'prazo_validade'
    },
    tamanho: { type: DataTypes.STRING(50), allowNull: true },
    data_cadastro: { 
      type: DataTypes.DATE, 
      allowNull: false, 
      defaultValue: DataTypes.NOW,
      field: 'data_cadastro'
    },
    ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { 
    sequelize, 
    tableName: 'items', 
    modelName: 'Item',
    timestamps: false
  }
);

Item.TIPO_ITEM = TIPO_ITEM;
module.exports = Item;