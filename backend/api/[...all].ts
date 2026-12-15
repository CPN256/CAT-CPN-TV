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
    // Log only safe error metadata; never log a connection string or credentials.
    console.error('CAT CPN TV MongoDB connection failed:', {
      name: error instanceof Error ? error.name : 'UnknownError',
      code: typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : ''
    });
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    const errorMessage = error instanceof Error ? error.message : '';
    const errorCode = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code ?? '') : '';
    let safeReason = 'MongoDB connection failed. Check Atlas network access and database credentials in Vercel.';
    if (/authentication failed|bad auth|auth failed/i.test(errorMessage) || errorCode === '8000') {
      safeReason = 'MongoDB authentication failed. Check the Atlas database username and password in MONGODB_URI.';
    } else if (/ENOTFOUND|querySrv|DNS|ECONNREFUSED|ETIMEDOUT|server selection/i.test(errorMessage) || errorName === 'MongooseServerSelectionError') {
      safeReason = 'MongoDB server could not be reached. Check the Atlas cluster hostname, cluster status, and Network Access IP allowlist.';
    } else if (/password contains unescaped characters|URI malformed/i.test(errorMessage)) {
      safeReason = 'The MongoDB password contains characters that must be URL-encoded in the Vercel MONGODB_URI value.';
    } else if (/Invalid scheme|Invalid connection string|mongodb\+srv/i.test(errorMessage) || errorName === 'MongoParseError') {
      safeReason = 'MONGODB_URI format is invalid. Copy the Atlas Node.js connection string and check special characters in the password are URL-encoded.';
    }
    const url = new URL(req.url || '/', 'https://vercel.internal');
    if (url.pathname === '/api/health') {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        ok: false,
        service: 'CAT CPN TV API',
        database: 'disconnected',
        diagnostic: errorName,
        reason: !process.env.MONGODB_URI ? 'MONGODB_URI is missing from Vercel environment variables.' : safeReason
      }));
      return;
    }
    // Fail closed while the database is unavailable instead of letting API handlers
    // hang on Mongoose buffering or return misleading route errors.
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, service: 'CAT CPN TV API', error: 'Database is temporarily unavailable.' }));
    return;
  }

  app(req as never, res as never);
}
