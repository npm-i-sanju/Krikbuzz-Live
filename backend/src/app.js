import express from 'express';
import cors from 'cors';
import healthRoute from './routes/health.routes.js';
import userRoute from './routes/user.routes.js';
import matchRoutes from './routes/matches.routes.js';

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(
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
app.use(express.static('public'));

app.use('/api', healthRoute);
app.use('/api/auth', userRoute);
app.use('/api/matches', matchRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found' });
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