import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'editor', 'producer', 'presenter', 'reporter'], required: true, default: 'editor' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const programmeSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  contentType: { type: String, enum: ['programme', 'movie', 'documentary', 'short'], default: 'programme', index: true },
  category: { type: String, required: true, enum: ['News', 'Culture', 'Sports', 'Entertainment', 'Education', 'Other'] },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  seriesTitle: { type: String, trim: true, maxlength: 120, default: '' },
  seasonNumber: { type: Number, min: 1, max: 99, default: 1 },
  episodeNumber: { type: Number, min: 1, max: 999, default: 1 },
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
  videoUrl: { type: String, trim: true, default: '' },
  sourceUrl: { type: String, trim: true, maxlength: 2000, default: '' },
  sourceName: { type: String, trim: true, maxlength: 160, default: '' },
  imported: { type: Boolean, default: false, index: true },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  publishedAt: { type: Date, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
newsArticleSchema.index({ sourceUrl: 1 });

export type NewsArticleDocument = InferSchemaType<typeof newsArticleSchema> & mongoose.Document;
export const NewsArticle = mongoose.models.NewsArticle || mongoose.model('NewsArticle', newsArticleSchema);


const liveBroadcastSchema = new Schema({
  title: { type: String, trim: true, maxlength: 120, default: 'CAT CPN TV Live' },
  description: { type: String, trim: true, maxlength: 1000, default: 'Our live channel is preparing for its next broadcast.' },
  status: { type: String, enum: ['offline', 'live'], default: 'offline' },
  playbackUrl: { type: String, trim: true, default: '' },
  logoKey: { type: String, enum: ['main', 'news', 'sports', 'entertainment', 'world', 'compact'], default: 'main' },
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

// Anonymous daily totals for station website visits.
const stationPageViewSchema = new Schema({
  day: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, unique: true },
  views: { type: Number, default: 0, min: 0 }
}, { timestamps: true });
export const StationPageView = mongoose.models.StationPageView || mongoose.model('StationPageView', stationPageViewSchema);

// Anonymous station-wide engagement and short-lived audience presence.
// Only a one-way hash of a random browser key is stored; no names, emails or IPs.
const stationEngagementSchema = new Schema({
  action: { type: String, enum: ['like', 'follow', 'share', 'watch'], required: true },
  visitorHash: { type: String, required: true },
  lastSeen: { type: Date, default: Date.now }
}, { timestamps: true });
stationEngagementSchema.index({ action: 1, visitorHash: 1 }, { unique: true });
stationEngagementSchema.index({ action: 1, lastSeen: 1 });
export const StationEngagement = mongoose.models.StationEngagement || mongoose.model('StationEngagement', stationEngagementSchema);



// Shared presenter and production plans, keyed by programme for access across staff devices.
const productionSegmentSchema = new Schema({
  id: { type: String, required: true, maxlength: 80 },
  title: { type: String, trim: true, maxlength: 120, default: '' },
  duration: { type: Number, min: 0, max: 240, default: 3 },
  presenter: { type: String, trim: true, maxlength: 100, default: '' },
  cue: { type: String, trim: true, maxlength: 300, default: '' },
  notes: { type: String, trim: true, maxlength: 700, default: '' }
}, { _id: false });
const productionPlanSchema = new Schema({
  programmeId: { type: Schema.Types.ObjectId, ref: 'Programme', required: true, unique: true, index: true },
  episodeTitle: { type: String, trim: true, maxlength: 140, default: '' },
  presenter: { type: String, trim: true, maxlength: 100, default: '' },
  guests: { type: String, trim: true, maxlength: 240, default: '' },
  recordDate: { type: String, maxlength: 10, default: '' },
  openingNotes: { type: String, trim: true, maxlength: 2500, default: '' },
  segments: { type: [productionSegmentSchema], default: [] },
  checks: { type: Schema.Types.Mixed, default: {} },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export type ProductionPlanDocument = InferSchemaType<typeof productionPlanSchema> & mongoose.Document;
export const ProductionPlan = mongoose.models.ProductionPlan || mongoose.model('ProductionPlan', productionPlanSchema);


// Private staff announcements shared across station devices.
const staffAnnouncementSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  body: { type: String, required: true, trim: true, maxlength: 3000 },
  priority: { type: String, enum: ['normal', 'important', 'urgent'], default: 'normal' },
  audience: { type: String, enum: ['all', 'admin', 'editor', 'producer', 'presenter'], default: 'all' },
  expiresAt: { type: Date, default: null },
  pinned: { type: Boolean, default: false },
  archived: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
staffAnnouncementSchema.index({ archived: 1, pinned: -1, createdAt: -1 });
export const StaffAnnouncement = mongoose.models.StaffAnnouncement || mongoose.model('StaffAnnouncement', staffAnnouncementSchema);


// Verified media assets stored by the configured Cloudinary account.
const mediaAssetSchema = new Schema({
  publicId: { type: String, required: true, unique: true, index: true },
  secureUrl: { type: String, required: true },
  resourceType: { type: String, enum: ['image', 'video'], required: true },
  format: { type: String, required: true, maxlength: 12 },
  bytes: { type: Number, required: true, min: 1 },
  originalFilename: { type: String, required: true, maxlength: 180 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export const MediaAsset = mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema);


// Private field-report submissions. These records are never exposed by the public news API.
const submissionAttachmentSchema = new Schema({
  publicId: { type: String, required: true, maxlength: 220 },
  secureUrl: { type: String, required: true },
  resourceType: { type: String, enum: ['image', 'video'], required: true },
  caption: { type: String, trim: true, maxlength: 240, default: '' },
  credit: { type: String, trim: true, maxlength: 160, default: '' }
}, { _id: false });
const submissionDecisionSchema = new Schema({
  status: { type: String, enum: ['submitted', 'in_review', 'changes_requested', 'approved', 'rejected'], required: true },
  note: { type: String, trim: true, maxlength: 1200, default: '' },
  decidedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  decidedAt: { type: Date, required: true, default: Date.now }
}, { _id: false });
const newsSubmissionSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  category: { type: String, required: true, enum: ['News', 'Business', 'Technology', 'Sports', 'Culture', 'Entertainment', 'Community', 'Other'], default: 'News' },
  summary: { type: String, trim: true, maxlength: 280, default: '' },
  draftContent: { type: String, trim: true, maxlength: 12000, default: '' },
  locationLabel: { type: String, trim: true, maxlength: 160, default: '' },
  eventDate: { type: Date, default: null },
  sourceNotes: { type: String, trim: true, maxlength: 3000, default: '' },
  sourceLinks: { type: [String], default: [] },
  attachments: { type: [submissionAttachmentSchema], default: [] },
  reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['draft', 'submitted', 'in_review', 'changes_requested', 'approved', 'rejected'], default: 'draft', index: true },
  editorNotes: { type: String, trim: true, maxlength: 1200, default: '' },
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null },
  articleId: { type: Schema.Types.ObjectId, ref: 'NewsArticle', default: null },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  assignmentNote: { type: String, trim: true, maxlength: 600, default: '' },
  dueAt: { type: Date, default: null },
  decisionHistory: { type: [submissionDecisionSchema], default: [] }
}, { timestamps: true });
newsSubmissionSchema.index({ status: 1, updatedAt: -1 });
export type NewsSubmissionDocument = InferSchemaType<typeof newsSubmissionSchema> & mongoose.Document;
export const NewsSubmission = mongoose.models.NewsSubmission || mongoose.model('NewsSubmission', newsSubmissionSchema);


// Shared internal production tasks for the station team.
const staffTaskSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  details: { type: String, trim: true, maxlength: 1200, default: '' },
  category: { type: String, enum: ['Newsroom', 'Broadcast', 'Graphics', 'Production', 'Administration', 'Other'], default: 'Production' },
  priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
  status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo' },
  assignedToEmail: { type: String, trim: true, lowercase: true, maxlength: 180, default: '' },
  dueAt: { type: Date, default: null },
  createdByEmail: { type: String, required: true, lowercase: true, maxlength: 180 }
}, { timestamps: true });
staffTaskSchema.index({ status: 1, dueAt: 1, createdAt: -1 });
export const StaffTask = mongoose.models.StaffTask || mongoose.model('StaffTask', staffTaskSchema);


// Football video records are published only after rights and embed permission are confirmed.
// The server also enforces a configured provider-host allowlist before returning an embed URL.
const footballVideoSchema = new Schema({
  kind: { type: String, enum: ['live', 'highlight'], required: true, index: true },
  matchId: { type: Number, default: null, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 700, default: '' },
  competition: { type: String, trim: true, maxlength: 140, default: '' },
  homeTeam: { type: String, trim: true, maxlength: 100, default: '' },
  awayTeam: { type: String, trim: true, maxlength: 100, default: '' },
  provider: { type: String, required: true, trim: true, maxlength: 100 },
  embedUrl: { type: String, required: true, trim: true, maxlength: 1000 },
  thumbnailUrl: { type: String, trim: true, maxlength: 1000, default: '' },
  rightsConfirmed: { type: Boolean, required: true, default: false },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
footballVideoSchema.index({ kind: 1, status: 1, createdAt: -1 });
export const FootballVideo = mongoose.models.FootballVideo || mongoose.model('FootballVideo', footballVideoSchema);
