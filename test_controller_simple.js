const express = require('express');
const puppeteer = require('puppeteer');

const app = express();

// Rota simples para testar PDF
app.get('/test-pdf', async (req, res) => {
  try {
    console.log('🧪 Testando geração de PDF via controller...');
    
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
        <title>Teste PDF Controller</title>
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
        <p>Código: TEST-CONTROLLER-123</p>
        <p>Este é um teste de geração de PDF via controller.</p>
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
    
    console.log('✅ PDF gerado via controller!');
    console.log('📄 Tamanho:', pdfBuffer.length);
    
    // Configurar headers para download do PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="teste-controller.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    
    // Enviar o PDF
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('❌ Erro no controller:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor de teste rodando na porta ${PORT}`);
  console.log(`📄 Teste: http://localhost:${PORT}/test-pdf`);
});

