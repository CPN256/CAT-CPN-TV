import 'dotenv/config';
import mongoose from 'mongoose';
import { app } from './server.js';

const port = Number(process.env.PORT || 4000);

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI must be configured.');
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`CAT CPN TV API listening on port ${port}`));
}

start().catch((error) => {
  console.error('API startup failed:', error);
  process.exit(1);
});
