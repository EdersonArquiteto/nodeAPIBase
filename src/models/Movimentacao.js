const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

const TIPO_MOVIMENTACAO = {
  ENTRADA: 'ENTRADA',
  SAIDA: 'SAIDA'
};

const STATUS_MOVIMENTACAO = {
  ATIVA: 'ATIVA',
  CANCELADA: 'CANCELADA'
};

class Movimentacao extends Model {}

Movimentacao.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    codigo: { 
      type: DataTypes.STRING(50), 
      allowNull: false, 
      unique: true,
      field: 'codigo'
    },
    tipo: { 
      type: DataTypes.ENUM(Object.values(TIPO_MOVIMENTACAO)), 
      allowNull: false,
      field: 'tipo'
    },
    status: { 
      type: DataTypes.ENUM(Object.values(STATUS_MOVIMENTACAO)), 
      allowNull: false, 
      defaultValue: STATUS_MOVIMENTACAO.ATIVA,
      field: 'status'
    },
    usuario_id: { 
      type: DataTypes.INTEGER.UNSIGNED, 
      allowNull: false,
      field: 'usuario_id',
      references: { model: 'users', key: 'id' }
    },
    usuario_solicitante: { 
      type: DataTypes.STRING(255), 
      allowNull: true,
      field: 'usuario_solicitante'
    },
    numero_pedido: { 
      type: DataTypes.STRING(100), 
      allowNull: true,
      field: 'numero_pedido'
    },
    numero_nf: { 
      type: DataTypes.STRING(100), 
      allowNull: true,
      field: 'numero_nf'
    },
    motivo_cancelamento: { 
      type: DataTypes.TEXT, 
      allowNull: true,
      field: 'motivo_cancelamento'
    },
    data_movimentacao: { 
      type: DataTypes.DATE, 
      allowNull: false, 
      defaultValue: DataTypes.NOW,
      field: 'data_movimentacao'
    },
    data_cancelamento: { 
      type: DataTypes.DATE, 
      allowNull: true,
      field: 'data_cancelamento'
    },
    observacoes: { 
      type: DataTypes.TEXT, 
      allowNull: true,
      field: 'observacoes'
    },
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
    }
  },
  { 
    sequelize, 
    tableName: 'movimentacoes', 
    modelName: 'Movimentacao',
    timestamps: false
  }
);

Movimentacao.TIPO_MOVIMENTACAO = TIPO_MOVIMENTACAO;
Movimentacao.STATUS_MOVIMENTACAO = STATUS_MOVIMENTACAO;

module.exports = Movimentacao;
