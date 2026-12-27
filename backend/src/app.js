import express from 'express';
import cors from 'cors';
import healthRoute from './routes/health.routes.js';
import userRoute from './routes/user.routes.js';
import matchRoutes from './routes/matches.routes.js';

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

// Render apna public URL khud is variable mein deta hai
if (process.env.RENDER_EXTERNAL_URL) allowedOrigins.push(process.env.RENDER_EXTERNAL_URL);

// static files CORS se pehle
app.use(express.static('public'));

app.use(
  '/api',
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      const error = new Error('Origin is not allowed by CORS');
      error.statusCode = 403;
      return callback(error);
    },
  }),
);
app.use(express.json({ limit: '16kb' }));

app.use('/api', healthRoute);
app.use('/api/auth', userRoute);
app.use('/api/matches', matchRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// page refresh par React app wapas do
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile('index.html', { root: 'public' });
});

app.use((err, req, res, next) => {
  console.error(err);
  const statusCode =
    err.statusCode ||
    (err.code === 11000 ? 409 : err.name === 'ValidationError' ? 400 : 500);

  res.status(statusCode).json({
    message: statusCode === 500 ? 'Something went wrong' : err.message,
  });
});

export default app;