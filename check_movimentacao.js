const axios = require('axios');

async function checkMovimentacao() {
  try {
    console.log('🔍 Verificando movimentações...');
    
    // Fazer login primeiro
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'admin@example.com',
      senha: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Token obtido');
    
    // Listar movimentações
    const movimentacoesResponse = await axios.get('http://localhost:3000/api/movimentacoes', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📋 Movimentações encontradas:', movimentacoesResponse.data.data.length);
    
    if (movimentacoesResponse.data.data.length > 0) {
      const movimentacao = movimentacoesResponse.data.data[0];
      console.log('📋 Primeira movimentação:', {
        id: movimentacao.id,
        codigo: movimentacao.codigo,
        tipo: movimentacao.tipo,
        status: movimentacao.status
      });
      
      // Testar recibo com a primeira movimentação
      console.log('🧪 Testando recibo com ID:', movimentacao.id);
      
      const reciboResponse = await axios.get(`http://localhost:3000/api/movimentacoes/${movimentacao.id}/recibo`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        responseType: 'arraybuffer'
      });
      
      console.log('✅ Recibo gerado com sucesso!');
      console.log('📄 Tamanho do PDF:', reciboResponse.data.length);
      
    } else {
      console.log('❌ Nenhuma movimentação encontrada');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
    }
  }
}

checkMovimentacao();

