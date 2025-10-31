// Teste para verificar o mapeamento do tipo_item
const axios = require('axios');

async function testTipoItem() {
  try {
    console.log('🧪 Testando mapeamento do tipo_item...');
    
    const response = await axios.get('http://localhost:3000/api/movimentacoes/1', {
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInBlcmZpbCI6IkFETUlOIiwiaWF0IjoxNzYxMjM0Mjc4LCJleHAiOjE3NjEyNjMwNzh9.hhEni_T1uTyWKmrYb7LFgNCQnpjIZDlWr1_qhkcqto8'
      }
    });
    
    console.log('📋 Dados da movimentação:');
    console.log('ID:', response.data.id);
    console.log('Itens:');
    response.data.itens.forEach((item, index) => {
      console.log(`  Item ${index + 1}:`);
      console.log(`    ID: ${item.id}`);
      console.log(`    tipo_item: ${item.tipo_item} (tipo: ${typeof item.tipo_item})`);
      console.log(`    item:`, item.item);
    });
    
  } catch (error) {
    console.error('❌ Erro ao testar:', error.response?.data || error.message);
  }
}

testTipoItem();
