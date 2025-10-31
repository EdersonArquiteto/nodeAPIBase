const puppeteer = require('puppeteer');

async function testSimplePDF() {
  try {
    console.log('🧪 Testando geração de PDF simples...');
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Teste PDF</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #000; margin-bottom: 20px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>📦 ESTOQUE</h1>
            <h2>Sistema de Controle de Estoque</h2>
        </div>
        <p>Data: ${new Date().toLocaleString('pt-BR')}</p>
        <p>Código: TEST-123</p>
        <p>Este é um teste de geração de PDF com Puppeteer.</p>
    </body>
    </html>
    `;
    
    await page.setContent(htmlContent);
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });
    
    await browser.close();
    
    console.log('✅ PDF gerado com sucesso!');
    console.log('📄 Tamanho:', pdfBuffer.length);
    
    // Salvar o PDF para verificar
    const fs = require('fs');
    fs.writeFileSync('teste.pdf', pdfBuffer);
    console.log('💾 PDF salvo como teste.pdf');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  }
}

testSimplePDF();

