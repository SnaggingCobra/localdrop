import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.routes.js';
import sessionRoutes from './routes/session.routes.js';


const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api', healthRoutes);
app.use('/api/session', sessionRoutes);


export default app;
