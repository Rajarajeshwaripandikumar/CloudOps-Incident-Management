import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import v1Routes from './routes/v1/index.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/v1/health', (_request, response) => {
  response.json({ status: 'ok', service: 'cloudops-api' });
});

app.get('/api/v1/ready', (_request, response) => {
  const ready = mongoose.connection.readyState === 1;

  response.status(ready ? 200 : 503).json({
    status: ready ? 'ok' : 'error',
    database: ready ? 'ready' : 'unavailable',
  });
});

app.use('/api/v1', v1Routes);
app.use(notFound);
app.use(errorHandler);

export default app;
