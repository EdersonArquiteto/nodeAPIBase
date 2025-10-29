const { sequelize } = require('../config/database');
const fs = require('fs');
const path = require('path');

async function runMigrations() {
  try {
    console.log('Iniciando migrações...');
    
    // Ler e executar o arquivo SQL de migração
    const migrationPath = path.join(__dirname, '../../migrations/create_movimentacao_tables.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Dividir o SQL em comandos individuais
    const commands = migrationSQL.split(';').filter(cmd => cmd.trim());
    
    for (const command of commands) {
      if (command.trim()) {
        await sequelize.query(command);
        console.log('✓ Comando executado:', command.substring(0, 50) + '...');
      }
    }
    
    console.log('✅ Migrações executadas com sucesso!');
    
    // Sincronizar modelos
    console.log('Sincronizando modelos...');
    const { Movimentacao, MovimentacaoItem } = require('../models');
    await Movimentacao.sync();
    await MovimentacaoItem.sync();
    
    console.log('✅ Modelos sincronizados!');
    
  } catch (error) {
    console.error('❌ Erro ao executar migrações:', error);
  } finally {
    await sequelize.close();
  }
}

runMigrations();
