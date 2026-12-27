import 'dotenv/config';
import http from 'node:http';
import connectDB from './db/index.js';
import app from './app.js';
import { User } from './models/user.model.js';
import { seedAdmin } from './db/seedAdmin.js';
import { startSimulator } from './services/matchEngine.js';
import { attachHub } from './ws/hub.js';
import { Prediction } from './models/prediction.model.js';
import { startScoring, recoverUnscored } from './services/predictions.js';
import { startCommentary } from './services/commentary.js';



const required = ['MONGO_URI', 'ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET'];
for (const name of required) {
  if (!process.env[name]) {
    console.error(`Set ${name} in .env`);
    process.exit(1);
  }
}

const port = process.env.PORT || 8000;

connectDB()
  .then(async () => {
    await User.init();
    await seedAdmin();
    await Prediction.init();
    await recoverUnscored();
    startScoring();
    startCommentary()
    await startSimulator();
    const server = http.createServer(app);
    attachHub(server);
    server.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Startup failed:', error.message);
    process.exit(1);
  });