import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'editor', 'producer', 'presenter'], required: true, default: 'editor' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const programmeSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, enum: ['News', 'Culture', 'Sports', 'Entertainment', 'Education', 'Other'] },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  scheduledAt: { type: Date, default: null },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  videoUrl: { type: String, trim: true, default: '' },
  thumbnailUrl: { type: String, trim: true, default: '' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export type UserDocument = InferSchemaType<typeof userSchema> & mongoose.Document;
export type ProgrammeDocument = InferSchemaType<typeof programmeSchema> & mongoose.Document;
export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Programme = mongoose.models.Programme || mongoose.model('Programme', programmeSchema);
