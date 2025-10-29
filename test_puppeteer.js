const puppeteer = require('puppeteer');

async function testPuppeteer() {
  try {
    console.log('🧪 Testando Puppeteer...');
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    console.log('✅ Browser iniciado');
    
    const page = await browser.newPage();
    await page.setContent('<h1>Teste Puppeteer</h1>');
    
    console.log('✅ Página criada');
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true
    });
    
    console.log('✅ PDF gerado, tamanho:', pdfBuffer.length);
    
    await browser.close();
    
    console.log('✅ Teste concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no teste Puppeteer:', error);
  }
}

testPuppeteer();

