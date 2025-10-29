const app = require('./app');
const { sequelize } = require('./models');
const { ensureDatabase } = require('./config/database');

const PORT = process.env.PORT || 3000;

async function waitForDatabase(maxRetries = 30, delay = 2000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await sequelize.authenticate();
      console.log('✅ Conexão com banco de dados estabelecida');
      return true;
    } catch (err) {
      console.log(`⏳ Tentativa ${i + 1}/${maxRetries} - Aguardando banco de dados...`);
      if (i === maxRetries - 1) throw err;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

async function start() {
  try {
    // Criar banco se não existir
    await ensureDatabase();
    
    // Aguardar e conectar ao banco com retry
    await waitForDatabase();
    
    // Sincronizar modelos (criar/atualizar tabelas)
    await sequelize.sync({ force: false });
    console.log('✅ Modelos sincronizados com banco de dados');
    
    // Criar usuário admin se não existir
    const { User } = require('./models');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
    
    const admin = await User.findOne({ where: { email: adminEmail } });
    if (!admin) {
      await User.create({ 
        nome: 'Administrador', 
        email: adminEmail, 
        senha: adminPass, 
        perfil: 'ADMIN' 
      });
      console.log(' Usuário admin criado:', adminEmail);
    }
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(` Servidor rodando na porta ${PORT}`);
      console.log(` Healthcheck: http://localhost:${PORT}/health`);
      console.log(` API: http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error(' Falha ao iniciar servidor:', err.message);
    process.exit(1);
  }
}

start();