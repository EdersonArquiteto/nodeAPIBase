const axios = require('axios');

async function testMovimentacaoDetails() {
  try {
    console.log('🧪 Testando endpoint de detalhes da movimentação...');
    
    // Primeiro, vamos listar as movimentações para pegar um ID
    const listResponse = await axios.get('http://localhost:3000/api/movimentacoes', {
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInBlcmZpbCI6IkFETUlOIiwiaWF0IjoxNzYxMjM0Mjc4LCJleHAiOjE3NjEyNjMwNzh9.hhEni_T1uTyWKmrYb7LFgNCQnpjIZDlWr1_qhkcqto8'
      }
    });
    
    console.log('📋 Lista de movimentações:', JSON.stringify(listResponse.data, null, 2));
    
    if (listResponse.data.data && listResponse.data.data.length > 0) {
      const movimentacaoId = listResponse.data.data[0].id;
      console.log(`🔍 Testando detalhes da movimentação ID: ${movimentacaoId}`);
      
      // Agora vamos buscar os detalhes
      const detailsResponse = await axios.get(`http://localhost:3000/api/movimentacoes/${movimentacaoId}`, {
        headers: {
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInBlcmZpbCI6IkFETUlOIiwiaWF0IjoxNzYxMjM0Mjc4LCJleHAiOjE3NjEyNjMwNzh9.hhEni_T1uTyWKmrYb7LFgNCQnpjIZDlWr1_qhkcqto8'
        }
      });
      
      console.log('📋 Detalhes da movimentação:', JSON.stringify(detailsResponse.data, null, 2));
    } else {
      console.log('❌ Nenhuma movimentação encontrada para testar');
    }
    
  } catch (error) {
    console.error('❌ Erro ao testar:', error.response?.data || error.message);
  }
}

testMovimentacaoDetails();
