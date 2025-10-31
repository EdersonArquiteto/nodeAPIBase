const axios = require('axios');

async function getValidToken() {
  try {
    console.log('🔐 Fazendo login para obter token válido...');
    
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@example.com',
      senha: 'admin123'
    });
    
    console.log('✅ Login realizado com sucesso!');
    console.log('🔑 Token:', loginResponse.data.token);
    
    return loginResponse.data.token;
    
  } catch (error) {
    console.error('❌ Erro ao fazer login:', error.response?.data || error.message);
    return null;
  }
}

getValidToken();
