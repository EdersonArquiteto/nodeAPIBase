const axios = require('axios');

async function testReciboEndpoint() {
  try {
    console.log('🧪 Testando endpoint de recibo...');
    
    // Primeiro, fazer login para obter token
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@example.com',
      senha: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Token obtido:', token.substring(0, 20) + '...');
    
    // Testar endpoint de recibo
    const reciboResponse = await axios.get('http://localhost:3000/api/movimentacoes/1/recibo', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      responseType: 'text'
    });
    
    console.log('✅ Recibo gerado com sucesso!');
    console.log('📄 Conteúdo do recibo:');
    console.log(reciboResponse.data);
    
  } catch (error) {
    console.error('❌ Erro ao testar recibo:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('URL:', error.config?.url);
  }
}

testReciboEndpoint();
