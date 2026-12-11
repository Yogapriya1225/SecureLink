import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    submission_id: { type: mongoose.Schema.Types.ObjectId, ref: 'URLSubmission', required: true, index: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // owner, for fast access checks
    scan_status: { type: String, enum: ['running', 'completed', 'failed'], default: 'running' },
    scan_type: { type: String, default: 'url-string' },
    scanned_at: { type: Date, default: Date.now },
    scan_duration: { type: Number, default: 0 }, // milliseconds
  },
  { timestamps: true }
);
schema.index({ user_id: 1, createdAt: -1 });

export default mongoose.model('URLScan', schema);
