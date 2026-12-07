
import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, '0.0.0.0', () => {
  console.log('------------------------------');
  console.log('       LocalDrop Server');
  console.log('------------------------------');
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
