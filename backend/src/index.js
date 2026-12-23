import 'dotenv/config';
import http from 'node:http';
import connectDB from './db/index.js';
import app from './app.js';

const port = process.env.PORT || 8000;

if (!process.env.MONGO_URI) {
  console.error('Set MONGO_URL in .env');
  process.exit(1);
}

connectDB()
  .then(() => {
    const server = http.createServer(app);
    server.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Startup failed:', error.message);
    process.exit(1);
  });