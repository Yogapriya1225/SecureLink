import mongoose from 'mongoose';

export const SUBMISSION_TYPES = ['manual', 'email', 'sms', 'social', 'other'];
export const SUBMISSION_STATUS = ['pending', 'scanned', 'failed'];

const schema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    original_url: { type: String, required: true, maxlength: 2048 },
    normalized_url: { type: String, required: true, maxlength: 4096, index: true },
    submission_type: { type: String, enum: SUBMISSION_TYPES, default: 'manual' },
    status: { type: String, enum: SUBMISSION_STATUS, default: 'pending' },
    submitted_at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
schema.index({ user_id: 1, createdAt: -1 });

export default mongoose.model('URLSubmission', schema);
