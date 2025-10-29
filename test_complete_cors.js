const axios = require('axios');

async function testCompleteCORS() {
  try {
    console.log('🧪 Teste completo de CORS...');
    
    // 1. Testar preflight OPTIONS
    console.log('\n1. Testando preflight OPTIONS...');
    const optionsResponse = await axios.options('http://localhost:3000/api/movimentacoes', {
      headers: {
        'Origin': 'http://localhost:51930',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type,Authorization'
      }
    });
    
    console.log('✅ OPTIONS funcionando!');
    console.log('Headers:', {
      'Access-Control-Allow-Origin': optionsResponse.headers['access-control-allow-origin'],
      'Access-Control-Allow-Methods': optionsResponse.headers['access-control-allow-methods'],
      'Access-Control-Allow-Headers': optionsResponse.headers['access-control-allow-headers'],
      'Access-Control-Allow-Credentials': optionsResponse.headers['access-control-allow-credentials']
    });
    
    // 2. Testar requisição GET com credenciais
    console.log('\n2. Testando requisição GET com credenciais...');
    const getResponse = await axios.get('http://localhost:3000/api/movimentacoes', {
      headers: {
        'Origin': 'http://localhost:51930',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token'
      },
      validateStatus: function (status) {
        return status < 500;
      }
    });
    
    console.log('✅ GET funcionando!');
    console.log('Status:', getResponse.status);
    console.log('Headers CORS:', {
      'Access-Control-Allow-Origin': getResponse.headers['access-control-allow-origin'],
      'Access-Control-Allow-Credentials': getResponse.headers['access-control-allow-credentials']
    });
    
    // 3. Testar endpoint de recibo especificamente
    console.log('\n3. Testando endpoint de recibo...');
    const reciboResponse = await axios.get('http://localhost:3000/api/movimentacoes/1/recibo', {
      headers: {
        'Origin': 'http://localhost:51930',
        'Authorization': 'Bearer test-token'
      },
      validateStatus: function (status) {
        return status < 500;
      }
    });
    
    console.log('✅ Recibo funcionando!');
    console.log('Status:', reciboResponse.status);
    console.log('Headers CORS:', {
      'Access-Control-Allow-Origin': reciboResponse.headers['access-control-allow-origin'],
      'Access-Control-Allow-Credentials': reciboResponse.headers['access-control-allow-credentials']
    });
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Headers:', error.response.headers);
    }
  }
}

testCompleteCORS();
