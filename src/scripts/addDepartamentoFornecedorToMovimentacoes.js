const { sequelize } = require('../config/database');

async function addDepartamentoFornecedorToMovimentacoes() {
  try {
    console.log('Adicionando campos departamento_id e fornecedor_id à tabela movimentacoes...');
    
    // Verificar se os campos já existem
    const [results] = await sequelize.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'movimentacoes' 
      AND COLUMN_NAME IN ('departamento_id', 'fornecedor_id')
    `);
    
    if (results.length === 0) {
      // Adicionar os campos
      await sequelize.query(`
        ALTER TABLE movimentacoes 
        ADD COLUMN departamento_id INT UNSIGNED NULL,
        ADD COLUMN fornecedor_id INT UNSIGNED NULL
      `);
      
      // Adicionar foreign keys
      await sequelize.query(`
        ALTER TABLE movimentacoes 
        ADD FOREIGN KEY (departamento_id) REFERENCES departments(id) ON DELETE SET NULL
      `);
      
      await sequelize.query(`
        ALTER TABLE movimentacoes 
        ADD FOREIGN KEY (fornecedor_id) REFERENCES suppliers(id) ON DELETE SET NULL
      `);
      
      // Adicionar índices
      await sequelize.query(`
        ALTER TABLE movimentacoes 
        ADD INDEX idx_departamento_id (departamento_id)
      `);
      
      await sequelize.query(`
        ALTER TABLE movimentacoes 
        ADD INDEX idx_fornecedor_id (fornecedor_id)
      `);
      
      console.log('✅ Campos adicionados com sucesso!');
    } else {
      console.log('ℹ️ Campos já existem na tabela movimentacoes');
    }
    
  } catch (error) {
    console.error('❌ Erro ao adicionar campos:', error);
  } finally {
    await sequelize.close();
  }
}

addDepartamentoFornecedorToMovimentacoes();
