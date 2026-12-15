import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.routes.js';
import sessionRoutes from './routes/session.routes.js';
import fileRoutes from './routes/file.routes.js';

const app = express();

const allowedOrigins = new Set(
  [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    ...(process.env.CLIENT_URL?.split(',') ?? []),
  ]
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, origin || true);
      return;
    }

    callback(null, false);
  },
}));
app.use(express.json());

// API routes
app.use('/api', healthRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/files', fileRoutes);

export default app;
