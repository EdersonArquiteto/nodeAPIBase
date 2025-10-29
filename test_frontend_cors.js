const axios = require('axios');

async function testFrontendCORS() {
  try {
    console.log('🧪 Testando CORS com simulação do frontend...');
    
    // Simular uma requisição do frontend Angular
    const response = await axios.get('http://localhost:3000/api/movimentacoes', {
      headers: {
        'Origin': 'http://localhost:51930',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer fake-token-for-test'
      },
      validateStatus: function (status) {
        return status < 500; // Aceitar qualquer status menor que 500
      }
    });
    
    console.log('✅ Requisição GET funcionando!');
    console.log('Status:', response.status);
    console.log('Headers CORS:', {
      'Access-Control-Allow-Origin': response.headers['access-control-allow-origin'],
      'Access-Control-Allow-Credentials': response.headers['access-control-allow-credentials']
    });
    
  } catch (error) {
    console.error('❌ Erro na requisição:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Headers:', error.response.headers);
    }
  }
}

testFrontendCORS();
