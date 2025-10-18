const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  try {
    console.log('🧪 Iniciando testes da API...\n');
    
    // 1. Teste de Healthcheck
    console.log('1. Testando Healthcheck...');
    const health = await axios.get('http://localhost:3000/health');
    console.log('✅ Healthcheck:', health.data);
    
    // 2. Teste de Login
    console.log('\n2. Testando Login...');
    const login = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@example.com',
      senha: 'admin123'
    });
    console.log('✅ Login realizado');
    const token = login.data.token;
    
    // 3. Teste de Listar Departamentos
    console.log('\n3. Testando Listar Departamentos...');
    const departments = await axios.get(`${BASE_URL}/departments`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Departamentos:', departments.data.length, 'encontrados');
    
    // 4. Teste de Criar Departamento
    console.log('\n4. Testando Criar Departamento...');
    const timestamp = Date.now();
    const newDept = await axios.post(`${BASE_URL}/departments`, {
      nome: `Teste Departamento ${timestamp}`,
      descricao: 'Departamento criado via teste'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Departamento criado:', newDept.data.nome);
    
    // 5. Teste de Listar Itens (antes de criar)
    console.log('\n5. Testando Listar Itens (antes de criar)...');
    const itemsBefore = await axios.get(`${BASE_URL}/items`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Itens antes:', itemsBefore.data.length, 'encontrados');
    
    // 6. Teste de Criar Item
    console.log('\n6. Testando Criar Item...');
    const newItem = await axios.post(`${BASE_URL}/items`, {
      nome: 'Produto Teste',
      tipo_item: 'Produto',
      unidade_medida: 'UN',
      quantidade_atual: 100,
      departamento_id: newDept.data.id
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Item criado:', newItem.data.nome);
    
    // 7. Teste de Listar Itens (depois de criar)
    console.log('\n7. Testando Listar Itens (depois de criar)...');
    const itemsAfter = await axios.get(`${BASE_URL}/items`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Itens depois:', itemsAfter.data.length, 'encontrados');
    console.log('✅ Item encontrado:', itemsAfter.data[0].nome);
    
    console.log('\n🎉 Todos os testes passaram!');
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.response?.data || error.message);
  }
}

testAPI();