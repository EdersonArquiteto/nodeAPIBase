require('dotenv').config();
const mysql = require('mysql2/promise');

async function fixDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME
    });

    console.log('Verificando dados problemáticos...');
    
    // Verificar valores que não estão no ENUM atual
    const [problematic] = await connection.execute(`
      SELECT id, nome, tipo_item 
      FROM items 
      WHERE tipo_item NOT IN (
        'PRODUTO', 
        'MATERIAL TERAPEUTICO', 
        'EQUIPAMENTO', 
        'FERRAMENTA', 
        'PAPELARIA', 
        'INSUMOS', 
        'MATERIAL DE LIMPEZA', 
        'UNIFORMES', 
        'OUTROS'
      )
    `);
    
    if (problematic.length > 0) {
      console.log('Encontrados registros com valores problemáticos:');
      problematic.forEach(row => console.log(`ID: ${row.id}, Nome: ${row.nome}, Tipo: ${row.tipo_item}`));
      
      console.log('\nAtualizando registros problemáticos para OUTROS...');
      await connection.execute(`
        UPDATE items 
        SET tipo_item = 'OUTROS' 
        WHERE tipo_item NOT IN (
          'PRODUTO', 
          'MATERIAL TERAPEUTICO', 
          'EQUIPAMENTO', 
          'FERRAMENTA', 
          'PAPELARIA', 
          'INSUMOS', 
          'MATERIAL DE LIMPEZA', 
          'UNIFORMES', 
          'OUTROS'
        )
      `);
      
      console.log(`${problematic.length} registros atualizados para OUTROS`);
    } else {
      console.log('Nenhum registro problemático encontrado');
    }

    // Verificar se ainda há problemas
    const [remaining] = await connection.execute(`
      SELECT COUNT(*) as count 
      FROM items 
      WHERE tipo_item NOT IN (
        'PRODUTO', 
        'MATERIAL TERAPEUTICO', 
        'EQUIPAMENTO', 
        'FERRAMENTA', 
        'PAPELARIA', 
        'INSUMOS', 
        'MATERIAL DE LIMPEZA', 
        'UNIFORMES', 
        'OUTROS'
      )
    `);
    
    if (remaining[0].count === 0) {
      console.log('✅ Banco de dados corrigido com sucesso!');
    } else {
      console.log(`❌ Ainda há ${remaining[0].count} registros problemáticos`);
    }

    await connection.end();
  } catch (error) {
    console.error('Erro ao corrigir banco:', error.message);
  }
}

fixDatabase();

