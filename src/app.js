const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
require('dotenv').config();

const routes = require('./routes');

const app = express();

// Middlewares de segurança
app.use(helmet());

// Configuração CORS
const corsOptions = {
  origin: [
    'http://localhost:4200', // Angular dev padrão
    'http://localhost:51930', // Angular dev (porta atual)
    'http://localhost:3000', // React dev
    'https://estoquedescomplicado.theoneapps.com.br' // Produção
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Middlewares
app.use(express.json());
app.use(morgan('dev'));

// Healthcheck
app.get('/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rotas da API
app.use('/api', routes);

// Tratamento global de erros
app.use((err, req, res, next) => {
  // Se a resposta já foi enviada, não fazer nada
  if (res.headersSent) {
    return next(err);
  }
  
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  console.error('Erro:', err);
  
  res.status(status).json({ 
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Rota 404
app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

module.exports = app;