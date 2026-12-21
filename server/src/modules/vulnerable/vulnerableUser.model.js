import mongoose from 'mongoose';

// Part 1 user. Deliberately weak: passwordHash is an unsalted MD5 hash.
const vulnerableUserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true }, // MD5 — intentional weakness
  },
  { timestamps: true, collection: 'vulnerable_users' },
);

export const VulnerableUser =
  mongoose.models.VulnerableUser || mongoose.model('VulnerableUser', vulnerableUserSchema);
