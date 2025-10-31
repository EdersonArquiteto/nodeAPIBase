const axios = require('axios');

async function testDirectRecibo() {
  try {
    console.log('🧪 Testando recibo diretamente...');
    
    // Fazer login primeiro
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@example.com',
      senha: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Token obtido');
    
    // Testar o endpoint de recibo
    const reciboResponse = await axios.get('http://localhost:3000/api/movimentacoes/1/recibo', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      responseType: 'arraybuffer' // Para receber dados binários
    });
    
    console.log('✅ Recibo gerado com sucesso!');
    console.log('📄 Tamanho do PDF:', reciboResponse.data.length);
    console.log('📄 Content-Type:', reciboResponse.headers['content-type']);
    
  } catch (error) {
    console.error('❌ Erro:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testDirectRecibo();

