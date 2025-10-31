const http = require('http');

function testAngularPDF() {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/movimentacoes/1/recibo',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInBlcmZpbCI6IkFETUlOIiwiaWF0IjoxNzYxNDA3MTYyLCJleHAiOjE3NjE0MzU5NjJ9.2b1BBKNOiBBBNSmGjagvTUbEK44lrTTLSYgCW6A5fDM'
    }
  };

  const req = http.request(options, (res) => {
    console.log('Status:', res.statusCode);
    console.log('Headers:');
    console.log('  Content-Type:', res.headers['content-type']);
    console.log('  Content-Length:', res.headers['content-length']);
    console.log('  Content-Disposition:', res.headers['content-disposition']);
    
    let data = Buffer.alloc(0);
    res.on('data', (chunk) => {
      data = Buffer.concat([data, chunk]);
    });
    
    res.on('end', () => {
      console.log('Tamanho total recebido:', data.length);
      console.log('Primeiros 10 bytes:', Array.from(data.slice(0, 10)));
      
      // Verificar se é um PDF válido (deve começar com %PDF)
      const header = data.slice(0, 4).toString();
      console.log('Header do arquivo:', header);
      
      if (header === '%PDF') {
        console.log('✅ PDF válido detectado!');
      } else {
        console.log('❌ PDF inválido - header:', header);
      }
      
      // Salvar o arquivo para teste
      const fs = require('fs');
      fs.writeFileSync('teste_angular.pdf', data);
      console.log('📄 Arquivo salvo como teste_angular.pdf');
    });
  });

  req.on('error', (e) => {
    console.error('Erro:', e.message);
  });

  req.end();
}

testAngularPDF();
