import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models.js';

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!uri || !email || !password) throw new Error('Set MONGODB_URI, ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD in backend/.env.');
  if (password.length < 14) throw new Error('Use a unique admin password with at least 14 characters.');
  await mongoose.connect(uri);
  if (await User.findOne({ role: 'admin' })) throw new Error('An admin account already exists. Bootstrap is disabled.');
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ email, passwordHash, role: 'admin', active: true });
  console.log(`Initial admin account created for ${email}. Remove bootstrap credentials from the environment now.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
