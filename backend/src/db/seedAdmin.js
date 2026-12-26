import { User } from '../models/user.model.js';

export async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const email = ADMIN_EMAIL.toLowerCase();
  const admin = (await User.findOne({ email })) ?? new User({ email, name: 'Admin' });

  admin.role = 'admin';
  admin.password = ADMIN_PASSWORD;
  await admin.save();
  console.log('Admin account ready');
}