import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export async function createUser(fields) {
  const existingUser = await User.findOne({ email: fields.email }).lean();

  if (existingUser) {
    throw new AppError('A user with this email already exists.', 409);
  }

  return User.create(fields);
}

export async function listUsers() {
  return User.find({ isActive: true })
    .select('_id name email')
    .sort({ name: 1 })
    .lean();
}