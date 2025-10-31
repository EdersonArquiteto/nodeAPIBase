const axios = require('axios');

async function testCORS() {
  try {
    console.log('🧪 Testando CORS...');
    
    // Testar preflight request
    const response = await axios.options('http://localhost:3000/api/movimentacoes', {
      headers: {
        'Origin': 'http://localhost:51930',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type,Authorization'
      }
    });
    
    console.log('✅ CORS preflight funcionando!');
    console.log('Headers CORS:', {
      'Access-Control-Allow-Origin': response.headers['access-control-allow-origin'],
      'Access-Control-Allow-Methods': response.headers['access-control-allow-methods'],
      'Access-Control-Allow-Headers': response.headers['access-control-allow-headers'],
      'Access-Control-Allow-Credentials': response.headers['access-control-allow-credentials']
    });
    
  } catch (error) {
    console.error('❌ Erro no teste CORS:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Headers:', error.response.headers);
    }
  }
}

testCORS();
