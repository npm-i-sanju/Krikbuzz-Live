import express from 'express';
//import cors from 'cors';
import healthRoute from './routes/health.routes.js';
import userRoute from './routes/user.routes.js';
import matchRoutes from './routes/matches.routes.js';

const app = express();

//app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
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