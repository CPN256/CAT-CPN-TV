import type { IncomingMessage, ServerResponse } from 'node:http';
import mongoose from 'mongoose';
import { app } from '../src/server.js';

let connection: Promise<typeof mongoose> | undefined;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  if (!connection) {
    connection = mongoose.connect(process.env.MONGODB_URI).catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectDatabase();
    app(req as never, res as never);
  } catch (error) {
    console.error('CAT CPN TV API initialization failed:', error instanceof Error ? error.message : 'Unknown error');
    if (!res.headersSent) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API temporarily unavailable. Check server configuration.' }));
    }
  }
}
