const axios = require('axios');

async function testCancelEndpoint() {
  try {
    console.log('🧪 Testando endpoint de cancelamento...');
    
    // Primeiro, fazer login para obter token
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@example.com',
      senha: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Token obtido:', token.substring(0, 20) + '...');
    
    // Testar endpoint de cancelamento
    const cancelResponse = await axios.put('http://localhost:3000/api/movimentacoes/1/cancel', {
      motivo_cancelamento: 'Teste de cancelamento'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Cancelamento realizado com sucesso:', cancelResponse.data);
    
  } catch (error) {
    console.error('❌ Erro ao testar cancelamento:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('URL:', error.config?.url);
  }
}

testCancelEndpoint();
