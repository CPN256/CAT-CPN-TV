import type { IncomingMessage, ServerResponse } from 'node:http';
import mongoose from 'mongoose';
import { app } from '../src/app.js';

let connection: Promise<typeof mongoose> | undefined;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured in the Vercel project.');
  if (!connection) {
    connection = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    }).catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Vercel may pass the catch-all function a path with the /api prefix
  // removed. Restore it so Express routes such as /api/health match.
  if (req.url) {
    const parsedUrl = new URL(req.url, 'https://vercel.internal');
    if (!parsedUrl.pathname.startsWith('/api/')) {
      req.url = `/api${parsedUrl.pathname === '/' ? '' : parsedUrl.pathname}${parsedUrl.search}`;
    }
  }

  try {
    await connectDatabase();
  } catch (error) {
    // Keep the health route available so it can report database status;
    // never expose the connection string or credentials in the response.
    console.error(
      'CAT CPN TV MongoDB connection failed:',
      error instanceof Error ? error.message : 'Unknown connection error'
    );
    const url = new URL(req.url || '/', 'https://vercel.internal');
    if (url.pathname === '/api/health') {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        ok: false,
        service: 'CAT CPN TV API',
        database: 'disconnected',
        reason: !process.env.MONGODB_URI ? 'MONGODB_URI is missing from Vercel environment variables.' : 'MongoDB connection failed. Check Atlas network access and database credentials in Vercel.'
      }));
      return;
    }
  }

  app(req as never, res as never);
}
