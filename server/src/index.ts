import express from 'express';
import cors from 'cors';
import questoesRouter from './routes/questoes.js';
import provasRouter from './routes/provas.js';
import correcaoRouter from './routes/correcao.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Rotas de Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Rotas de API
app.use('/api/questoes', questoesRouter);
app.use('/api/provas', provasRouter);
app.use('/api/correcao', correcaoRouter);

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    nome: 'Sistema de Provas - API',
    versao: '1.0.0',
    endpoints: {
      questoes: '/api/questoes',
      provas: '/api/provas',
      correcao: '/api/correcao',
      health: '/api/health',
    },
  });
});

// Tratamento de erro 404
app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada',
    path: req.path,
    metodo: req.method,
  });
});

app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ API Documentation: http://localhost:${PORT}/api/questoes`);
  console.log(`✓ Health Check: http://localhost:${PORT}/api/health`);
});
