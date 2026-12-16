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


const newsArticleSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  category: { type: String, required: true, enum: ['News', 'Business', 'Technology', 'Sports', 'Culture', 'Entertainment', 'Community', 'Other'], default: 'News' },
  summary: { type: String, trim: true, maxlength: 280, default: '' },
  content: { type: String, required: true, trim: true, maxlength: 12000 },
  imageUrl: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  publishedAt: { type: Date, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export type NewsArticleDocument = InferSchemaType<typeof newsArticleSchema> & mongoose.Document;
export const NewsArticle = mongoose.models.NewsArticle || mongoose.model('NewsArticle', newsArticleSchema);


const liveBroadcastSchema = new Schema({
  title: { type: String, trim: true, maxlength: 120, default: 'CAT CPN TV Live' },
  description: { type: String, trim: true, maxlength: 1000, default: 'Our live channel is preparing for its next broadcast.' },
  status: { type: String, enum: ['offline', 'live'], default: 'offline' },
  playbackUrl: { type: String, trim: true, default: '' },
  tiktokStatus: { type: String, enum: ['offline', 'live'], default: 'offline' },
  tiktokUrl: { type: String, trim: true, default: '' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

export type LiveBroadcastDocument = InferSchemaType<typeof liveBroadcastSchema> & mongoose.Document;
export const LiveBroadcast = mongoose.models.LiveBroadcast || mongoose.model('LiveBroadcast', liveBroadcastSchema);


// Anonymous aggregate content views. No viewer identifiers or IP addresses are stored.
const analyticsCounterSchema = new Schema({
  contentType: { type: String, enum: ['programme', 'news'], required: true },
  contentId: { type: String, required: true, maxlength: 80 },
  title: { type: String, required: true, maxlength: 150 },
  day: { type: String, required: true, match: /^\\d{4}-\\d{2}-\\d{2}$/ },
  views: { type: Number, default: 0, min: 0 }
}, { timestamps: true });
analyticsCounterSchema.index({ contentType: 1, contentId: 1, day: 1 }, { unique: true });
analyticsCounterSchema.index({ day: 1 });
export const AnalyticsCounter = mongoose.models.AnalyticsCounter || mongoose.model('AnalyticsCounter', analyticsCounterSchema);
