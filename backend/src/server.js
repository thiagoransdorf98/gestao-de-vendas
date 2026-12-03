import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import vendasRoutes from './routes/vendas.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const variaveisObrigatorias = [
  'DB_HOST',
  'DB_USER',
  'DB_NAME',
  'JWT_SECRET'
];

for (const nome of variaveisObrigatorias) {
  if (!process.env[nome]) {
    throw new Error(`A variável ${nome} não foi configurada no arquivo .env.`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ORIGEM_FRONTEND = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Permite chamadas do frontend indicado, sem liberar qualquer origem.
app.use(cors({ origin: ORIGEM_FRONTEND }));

// Permite interpretar corpos de requisição no formato JSON.
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({ mensagem: 'API funcionando.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/vendas', vendasRoutes);

// Rota não encontrada.
app.use((req, res) => {
  res.status(404).json({ erro: 'Endpoint não encontrado.' });
});

// Middleware centralizado deve ser registrado por último.
app.use(errorHandler);

async function iniciarServidor() {
  try {
    await pool.query('SELECT 1');
    app.listen(PORT, () => {
      console.log(`API ouvindo em http://localhost:${PORT}`);
      console.log(`Origem permitida do frontend: ${ORIGEM_FRONTEND}`);
    });
  } catch (erro) {
    console.error('Não foi possível conectar ao MySQL. Confira o arquivo .env.');
    console.error(erro.message);
    process.exit(1);
  }
}

iniciarServidor();
