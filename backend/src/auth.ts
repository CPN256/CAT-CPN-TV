import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from './models.js';

export type StaffRole = 'admin' | 'editor' | 'producer' | 'presenter' | 'reporter';
export type SessionUser = { id: string; email: string; role: StaffRole };
declare global {
  namespace Express { interface Request { staff?: SessionUser } }
}

const cookieName = process.env.COOKIE_NAME || 'catcpn_tv_session';
const jwtSecret = process.env.JWT_SECRET || '';
if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
}

export function issueSession(user: SessionUser) {
  return jwt.sign(user, jwtSecret, { expiresIn: '8h', issuer: 'cat-cpn-tv-api', audience: 'cat-cpn-tv-admin' });
}

export function setSessionCookie(res: Response, token: string) {
  const sameSite = process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax';
  res.cookie(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
    sameSite, path: '/', maxAge: 8 * 60 * 60 * 1000
  });
}

export function clearSessionCookie(res: Response) {
  const sameSite = process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax';
  res.clearCookie(cookieName, { httpOnly: true, secure: process.env.NODE_ENV === 'production' || sameSite === 'none', sameSite, path: '/' });
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[cookieName];
  if (!token) return res.status(401).json({ error: 'Please sign in.' });
  try {
    const session = jwt.verify(token, jwtSecret, { issuer: 'cat-cpn-tv-api', audience: 'cat-cpn-tv-admin' }) as SessionUser;
    // Re-check the account on every protected request so disabled staff and changed
    // roles take effect immediately instead of waiting for the eight-hour token expiry.
    const user = await User.findById(session.id).select('email role active');
    if (!user || !user.active) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'This staff account is no longer active. Please contact the station administrator.' });
    }
    req.staff = { id: user.id, email: user.email, role: user.role as StaffRole };
    next();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Your session has expired or could not be verified. Please sign in again.' });
  }
}

export function requireRoles(...roles: StaffRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.staff || !roles.includes(req.staff.role)) return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    next();
  };
}
