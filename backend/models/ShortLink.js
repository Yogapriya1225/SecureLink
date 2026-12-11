import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    submission_id: { type: mongoose.Schema.Types.ObjectId, ref: 'URLSubmission', required: true, index: true },
    original_url: { type: String, required: true },
    short_code: { type: String, required: true, unique: true },
    click_count: { type: Number, default: 0 },
    expires_at: { type: Date, default: null },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true }
);
schema.index({ user_id: 1, click_count: -1 });

export default mongoose.model('ShortLink', schema);
